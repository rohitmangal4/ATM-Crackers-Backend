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
exports.BannersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
let BannersService = class BannersService {
    bannerRepo;
    constructor(bannerRepo) {
        this.bannerRepo = bannerRepo;
    }
    async findAll(query) {
        const { page, limit, sortOrder } = query;
        const qb = this.bannerRepo.createQueryBuilder('banner');
        qb.orderBy('banner.sort_order', 'ASC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async findByPlacement(placement) {
        return this.bannerRepo.find({
            where: { placement, isActive: true },
            order: { sortOrder: 'ASC' },
        });
    }
    async findOne(id) {
        const banner = await this.bannerRepo.findOne({ where: { id } });
        if (!banner)
            throw new common_1.NotFoundException('Banner not found');
        return banner;
    }
    async create(data) {
        const banner = this.bannerRepo.create(data);
        return this.bannerRepo.save(banner);
    }
    async update(id, data) {
        const banner = await this.findOne(id);
        Object.assign(banner, data);
        return this.bannerRepo.save(banner);
    }
    async remove(id) {
        const banner = await this.findOne(id);
        await this.bannerRepo.remove(banner);
        return { message: 'Banner deleted successfully' };
    }
    async toggleActive(id) {
        const banner = await this.findOne(id);
        banner.isActive = !banner.isActive;
        return this.bannerRepo.save(banner);
    }
    async reorder(ids) {
        const updates = ids.map((id, index) => this.bannerRepo.update(id, { sortOrder: index + 1 }));
        await Promise.all(updates);
        return { message: 'Banners reordered successfully' };
    }
};
exports.BannersService = BannersService;
exports.BannersService = BannersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Banner)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], BannersService);
//# sourceMappingURL=banners.service.js.map