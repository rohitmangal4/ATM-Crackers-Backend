import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Product, ProductImage, Category } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';
import { OffersService } from '../offers/offers.service';

export interface ProductFilterDto extends PaginationDto {
  categoryId?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    private readonly offersService: OffersService,
  ) {}

  async findAll(query: ProductFilterDto) {
    const { page, limit, search, sortBy, sortOrder, categoryId, isActive, isFeatured, minPrice, maxPrice } = query;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images');

    if (search) {
      qb.andWhere(
        '(product.name ILIKE :search OR product.sku ILIKE :search OR product.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (categoryId) {
      qb.andWhere('product.category_id = :categoryId', { categoryId });
    }

    if (isActive !== undefined) {
      qb.andWhere('product.is_active = :isActive', { isActive });
    }

    if (isFeatured !== undefined) {
      qb.andWhere('product.is_featured = :isFeatured', { isFeatured });
    }

    if (minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    const sortField = sortBy || 'createdAt';
    const validSortFields = ['name', 'price', 'createdAt', 'stockQuantity', 'sortOrder'];
    const field = validSortFields.includes(sortField) ? sortField : 'createdAt';
    qb.orderBy(`product.${field}`, sortOrder || 'DESC');

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const processedData = await this.applyDiscountsToProducts(data);
    return buildPaginatedResponse(processedData, total, page, limit);
  }

  async findFeatured(limit: number = 8) {
    const data = await this.productRepo.find({
      where: { isActive: true, isFeatured: true },
      relations: { category: true, images: true },
      order: { createdAt: 'DESC' },
      take: limit,
    });
    return this.applyDiscountsToProducts(data);
  }

  async findByCategory(categorySlug: string, query: PaginationDto) {
    const category = await this.categoryRepo.findOne({
      where: { slug: categorySlug, isActive: true },
    });
    if (!category) throw new NotFoundException('Category not found');

    const { page, limit, sortBy, sortOrder } = query;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.category_id = :categoryId', { categoryId: category.id })
      .andWhere('product.is_active = true');

    const sortField = sortBy || 'createdAt';
    qb.orderBy(`product.${sortField}`, sortOrder || 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const processedData = await this.applyDiscountsToProducts(data);
    return {
      category,
      ...buildPaginatedResponse(processedData, total, page, limit),
    };
  }

  async findOneBySlug(slug: string) {
    const product = await this.productRepo.findOne({
      where: { slug, isActive: true },
      relations: { category: true, images: true },
    });
    if (!product) throw new NotFoundException('Product not found');

    const processedProduct = await this.applyDiscountsToProduct(product);

    // Get related products
    const related = await this.productRepo.find({
      where: { categoryId: product.categoryId, isActive: true },
      relations: { images: true },
      take: 5,
    });

    const filteredRelated = related.filter((p) => p.id !== product.id).slice(0, 4);
    const processedRelated = await this.applyDiscountsToProducts(filteredRelated);

    return {
      ...processedProduct,
      relatedProducts: processedRelated,
    };
  }

  async findOne(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: { category: true, images: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(data: Partial<Product>) {
    if (!data.slug && data.name) {
      data.slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    const existingSlug = await this.productRepo.findOne({ where: { slug: data.slug } });
    if (existingSlug) throw new ConflictException('Product slug already exists');

    if (data.sku) {
      const existingSku = await this.productRepo.findOne({ where: { sku: data.sku } });
      if (existingSku) throw new ConflictException('Product SKU already exists');
    }

    const product = this.productRepo.create(data);
    return this.productRepo.save(product);
  }

  async update(id: string, data: Partial<Product>) {
    const product = await this.findOne(id);

    if (data.slug && data.slug !== product.slug) {
      const existing = await this.productRepo.findOne({ where: { slug: data.slug } });
      if (existing) throw new ConflictException('Product slug already exists');
    }

    if (data.sku && data.sku !== product.sku) {
      const existing = await this.productRepo.findOne({ where: { sku: data.sku } });
      if (existing) throw new ConflictException('Product SKU already exists');
    }

    Object.assign(product, data);
    return this.productRepo.save(product);
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    await this.productRepo.remove(product);
    return { message: 'Product deleted successfully' };
  }

  async toggleActive(id: string) {
    const product = await this.findOne(id);
    product.isActive = !product.isActive;
    return this.productRepo.save(product);
  }

  async toggleFeatured(id: string) {
    const product = await this.findOne(id);
    product.isFeatured = !product.isFeatured;
    return this.productRepo.save(product);
  }

  // Image management
  async addImage(productId: string, imageData: Partial<ProductImage>) {
    await this.findOne(productId); // validate product exists
    const image = this.imageRepo.create({ ...imageData, productId });
    return this.imageRepo.save(image);
  }

  async removeImage(imageId: string) {
    const image = await this.imageRepo.findOne({ where: { id: imageId } });
    if (!image) throw new NotFoundException('Image not found');
    await this.imageRepo.remove(image);
    return { message: 'Image deleted successfully' };
  }

  async setPrimaryImage(productId: string, imageId: string) {
    await this.imageRepo.update({ productId }, { isPrimary: false });
    await this.imageRepo.update(imageId, { isPrimary: true });
    return { message: 'Primary image set successfully' };
  }

  // Low stock products (for admin dashboard)
  async findLowStock() {
    return this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.stock_quantity <= product.low_stock_threshold')
      .andWhere('product.is_active = true')
      .orderBy('product.stock_quantity', 'ASC')
      .getMany();
  }

  // Search products fast (for POS)
  async quickSearch(term: string, limit: number = 10) {
    const data = await this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.is_active = true')
      .andWhere(
        '(product.name ILIKE :term OR product.sku ILIKE :term)',
        { term: `%${term}%` },
      )
      .orderBy('product.name', 'ASC')
      .take(limit)
      .getMany();
    return this.applyDiscountsToProducts(data);
  }

  async findOneWithDiscount(id: string) {
    const product = await this.findOne(id);
    return this.applyDiscountsToProduct(product);
  }

  private async applyDiscountsToProduct(product: Product): Promise<any> {
    const discountInfo = await this.offersService.getProductDiscountInfo(product);
    return {
      ...product,
      originalPrice: discountInfo.originalPrice,
      price: discountInfo.discountedPrice,
      discountPercent: discountInfo.discountPercent,
    };
  }

  private async applyDiscountsToProducts(products: Product[]): Promise<any[]> {
    return Promise.all(products.map((p) => this.applyDiscountsToProduct(p)));
  }
}
