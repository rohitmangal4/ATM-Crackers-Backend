"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
const offers_service_1 = require("../offers/offers.service");
let ProductsService = class ProductsService {
    productRepo;
    imageRepo;
    categoryRepo;
    offersService;
    constructor(productRepo, imageRepo, categoryRepo, offersService) {
        this.productRepo = productRepo;
        this.imageRepo = imageRepo;
        this.categoryRepo = categoryRepo;
        this.offersService = offersService;
    }
    async findAll(query) {
        const { page, limit, search, sortBy, sortOrder, categoryId, isActive, isFeatured, minPrice, maxPrice } = query;
        const qb = this.productRepo
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .leftJoinAndSelect('product.images', 'images');
        if (search) {
            qb.andWhere('(product.name ILIKE :search OR product.sku ILIKE :search OR product.description ILIKE :search)', { search: `%${search}%` });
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
        return (0, dto_1.buildPaginatedResponse)(processedData, total, page, limit);
    }
    async findFeatured(limit = 8) {
        const data = await this.productRepo.find({
            where: { isActive: true, isFeatured: true },
            relations: { category: true, images: true },
            order: { createdAt: 'DESC' },
            take: limit,
        });
        return this.applyDiscountsToProducts(data);
    }
    async findByCategory(categorySlug, query) {
        const category = await this.categoryRepo.findOne({
            where: { slug: categorySlug, isActive: true },
        });
        if (!category)
            throw new common_1.NotFoundException('Category not found');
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
            ...(0, dto_1.buildPaginatedResponse)(processedData, total, page, limit),
        };
    }
    async findOneBySlug(slug) {
        const product = await this.productRepo.findOne({
            where: { slug, isActive: true },
            relations: { category: true, images: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const processedProduct = await this.applyDiscountsToProduct(product);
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
    async findOne(id) {
        const product = await this.productRepo.findOne({
            where: { id },
            relations: { category: true, images: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async create(data) {
        if (!data.slug && data.name) {
            data.slug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
        }
        const existingSlug = await this.productRepo.findOne({ where: { slug: data.slug } });
        if (existingSlug)
            throw new common_1.ConflictException('Product slug already exists');
        if (data.sku) {
            const existingSku = await this.productRepo.findOne({ where: { sku: data.sku } });
            if (existingSku)
                throw new common_1.ConflictException('Product SKU already exists');
        }
        const product = this.productRepo.create(data);
        return this.productRepo.save(product);
    }
    async update(id, data) {
        const product = await this.findOne(id);
        if (data.slug && data.slug !== product.slug) {
            const existing = await this.productRepo.findOne({ where: { slug: data.slug } });
            if (existing)
                throw new common_1.ConflictException('Product slug already exists');
        }
        if (data.sku && data.sku !== product.sku) {
            const existing = await this.productRepo.findOne({ where: { sku: data.sku } });
            if (existing)
                throw new common_1.ConflictException('Product SKU already exists');
        }
        Object.assign(product, data);
        return this.productRepo.save(product);
    }
    async remove(id) {
        const product = await this.findOne(id);
        await this.productRepo.remove(product);
        return { message: 'Product deleted successfully' };
    }
    async toggleActive(id) {
        const product = await this.findOne(id);
        product.isActive = !product.isActive;
        return this.productRepo.save(product);
    }
    async toggleFeatured(id) {
        const product = await this.findOne(id);
        product.isFeatured = !product.isFeatured;
        return this.productRepo.save(product);
    }
    async addImage(productId, imageData) {
        await this.findOne(productId);
        const image = this.imageRepo.create({ ...imageData, productId });
        return this.imageRepo.save(image);
    }
    async removeImage(imageId) {
        const image = await this.imageRepo.findOne({ where: { id: imageId } });
        if (!image)
            throw new common_1.NotFoundException('Image not found');
        await this.imageRepo.remove(image);
        return { message: 'Image deleted successfully' };
    }
    async setPrimaryImage(productId, imageId) {
        await this.imageRepo.update({ productId }, { isPrimary: false });
        await this.imageRepo.update(imageId, { isPrimary: true });
        return { message: 'Primary image set successfully' };
    }
    async findLowStock() {
        return this.productRepo
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .where('product.stock_quantity <= product.low_stock_threshold')
            .andWhere('product.is_active = true')
            .orderBy('product.stock_quantity', 'ASC')
            .getMany();
    }
    async quickSearch(term, limit = 10) {
        const data = await this.productRepo
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.images', 'images')
            .where('product.is_active = true')
            .andWhere('(product.name ILIKE :term OR product.sku ILIKE :term)', { term: `%${term}%` })
            .orderBy('product.name', 'ASC')
            .take(limit)
            .getMany();
        return this.applyDiscountsToProducts(data);
    }
    async findOneWithDiscount(id) {
        const product = await this.findOne(id);
        return this.applyDiscountsToProduct(product);
    }
    async applyDiscountsToProduct(product) {
        const discountInfo = await this.offersService.getProductDiscountInfo(product);
        return {
            ...product,
            originalPrice: discountInfo.originalPrice,
            price: discountInfo.discountedPrice,
            discountPercent: discountInfo.discountPercent,
        };
    }
    async applyDiscountsToProducts(products) {
        return Promise.all(products.map((p) => this.applyDiscountsToProduct(p)));
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.ProductImage)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        offers_service_1.OffersService])
], ProductsService);
//# sourceMappingURL=products.service.js.map