import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Category, Product } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async findAll(query: PaginationDto) {
    const { page, limit, search, sortBy, sortOrder } = query;

    const qb = this.categoryRepo.createQueryBuilder('category');

    if (search) {
      qb.where('category.name ILIKE :search', { search: `%${search}%` });
    }

    qb.orderBy(
      `category.${sortBy || 'sortOrder'}`,
      sortOrder || 'ASC',
    );

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findAllActive() {
    const categories = await this.categoryRepo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC' },
    });

    // Get product counts
    const counts = await this.productRepo
      .createQueryBuilder('p')
      .select('p.category_id', 'categoryId')
      .addSelect('COUNT(p.id)', 'count')
      .where('p.is_active = true')
      .groupBy('p.category_id')
      .getRawMany();

    const countMap = new Map(counts.map((c) => [c.categoryId, parseInt(c.count)]));

    return categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.id) || 0,
    }));
  }

  async findOneBySlug(slug: string) {
    const category = await this.categoryRepo.findOne({
      where: { slug, isActive: true },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async findOne(id: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async create(data: Partial<Category>) {
    // Generate slug from name if not provided
    if (!data.slug && data.name) {
      data.slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    const existing = await this.categoryRepo.findOne({
      where: { slug: data.slug },
    });
    if (existing) throw new ConflictException('Category slug already exists');

    const category = this.categoryRepo.create(data);
    return this.categoryRepo.save(category);
  }

  async update(id: string, data: Partial<Category>) {
    const category = await this.findOne(id);

    if (data.slug && data.slug !== category.slug) {
      const existing = await this.categoryRepo.findOne({
        where: { slug: data.slug },
      });
      if (existing) throw new ConflictException('Category slug already exists');
    }

    Object.assign(category, data);
    return this.categoryRepo.save(category);
  }

  async remove(id: string) {
    const category = await this.findOne(id);
    await this.categoryRepo.remove(category);
    return { message: 'Category deleted successfully' };
  }

  async toggleActive(id: string) {
    const category = await this.findOne(id);
    category.isActive = !category.isActive;
    return this.categoryRepo.save(category);
  }

  async reorder(ids: string[]) {
    const updates = ids.map((id, index) =>
      this.categoryRepo.update(id, { sortOrder: index + 1 }),
    );
    await Promise.all(updates);
    return { message: 'Categories reordered successfully' };
  }
}
