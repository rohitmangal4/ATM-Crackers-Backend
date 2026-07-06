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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
let CategoriesService = class CategoriesService {
    categoryRepo;
    productRepo;
    constructor(categoryRepo, productRepo) {
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
    }
    async findAll(query) {
        const { page, limit, search, sortBy, sortOrder } = query;
        const qb = this.categoryRepo.createQueryBuilder('category');
        if (search) {
            qb.where('category.name ILIKE :search', { search: `%${search}%` });
        }
        qb.orderBy(`category.${sortBy || 'sortOrder'}`, sortOrder || 'ASC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async findAllActive() {
        const categories = await this.categoryRepo.find({
            where: { isActive: true },
            order: { sortOrder: 'ASC' },
        });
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
    async findOneBySlug(slug) {
        const category = await this.categoryRepo.findOne({
            where: { slug, isActive: true },
        });
        if (!category)
            throw new common_1.NotFoundException('Category not found');
        return category;
    }
    async findOne(id) {
        const category = await this.categoryRepo.findOne({ where: { id } });
        if (!category)
            throw new common_1.NotFoundException('Category not found');
        return category;
    }
    async create(data) {
        if (!data.slug && data.name) {
            data.slug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
        }
        const existing = await this.categoryRepo.findOne({
            where: { slug: data.slug },
        });
        if (existing)
            throw new common_1.ConflictException('Category slug already exists');
        const category = this.categoryRepo.create(data);
        return this.categoryRepo.save(category);
    }
    async update(id, data) {
        const category = await this.findOne(id);
        if (data.slug && data.slug !== category.slug) {
            const existing = await this.categoryRepo.findOne({
                where: { slug: data.slug },
            });
            if (existing)
                throw new common_1.ConflictException('Category slug already exists');
        }
        Object.assign(category, data);
        return this.categoryRepo.save(category);
    }
    async remove(id) {
        const category = await this.findOne(id);
        await this.categoryRepo.remove(category);
        return { message: 'Category deleted successfully' };
    }
    async toggleActive(id) {
        const category = await this.findOne(id);
        category.isActive = !category.isActive;
        return this.categoryRepo.save(category);
    }
    async reorder(ids) {
        const updates = ids.map((id, index) => this.categoryRepo.update(id, { sortOrder: index + 1 }));
        await Promise.all(updates);
        return { message: 'Categories reordered successfully' };
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Category)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map