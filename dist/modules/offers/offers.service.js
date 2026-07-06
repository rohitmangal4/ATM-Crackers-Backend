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
exports.OffersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
const settings_service_1 = require("../settings/settings.service");
let OffersService = class OffersService {
    offerRepo;
    settingsService;
    constructor(offerRepo, settingsService) {
        this.offerRepo = offerRepo;
        this.settingsService = settingsService;
    }
    async findAll(query) {
        const { page, limit, search, sortOrder } = query;
        const qb = this.offerRepo.createQueryBuilder('offer');
        if (search) {
            qb.where('offer.title ILIKE :search', { search: `%${search}%` });
        }
        qb.orderBy('offer.created_at', sortOrder || 'DESC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async findActiveOffers() {
        const now = new Date();
        return this.offerRepo.find({
            where: {
                isActive: true,
                startDate: (0, typeorm_2.LessThanOrEqual)(now),
                endDate: (0, typeorm_2.MoreThanOrEqual)(now),
            },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id) {
        const offer = await this.offerRepo.findOne({ where: { id } });
        if (!offer)
            throw new common_1.NotFoundException('Offer not found');
        return offer;
    }
    async create(data) {
        const offer = this.offerRepo.create(data);
        return this.offerRepo.save(offer);
    }
    async update(id, data) {
        const offer = await this.findOne(id);
        Object.assign(offer, data);
        return this.offerRepo.save(offer);
    }
    async remove(id) {
        const offer = await this.findOne(id);
        await this.offerRepo.remove(offer);
        return { message: 'Offer deleted successfully' };
    }
    async toggleActive(id) {
        const offer = await this.findOne(id);
        offer.isActive = !offer.isActive;
        return this.offerRepo.save(offer);
    }
    async getDiscountForProduct(productId, categoryId) {
        const now = new Date();
        const offers = await this.offerRepo.find({
            where: [
                { applicableType: 'PRODUCT', applicableId: productId, isActive: true },
                { applicableType: 'CATEGORY', applicableId: categoryId, isActive: true },
                { applicableType: 'ALL', isActive: true },
            ],
        });
        const activeOffers = offers.filter((o) => o.startDate <= now && o.endDate >= now);
        if (activeOffers.length === 0)
            return 0;
        return Math.max(...activeOffers.map((o) => Number(o.discountPercent)));
    }
    async getProductDiscountInfo(product) {
        const globalDiscount = await this.settingsService.getGlobalDiscount();
        const offersDiscount = await this.getDiscountForProduct(product.id, product.categoryId);
        const discountPercent = Math.max(globalDiscount, offersDiscount);
        const originalPrice = Number(product.price);
        const discountedPrice = Math.round(originalPrice * (1 - discountPercent / 100) * 100) / 100;
        return {
            originalPrice,
            discountPercent,
            discountedPrice,
        };
    }
};
exports.OffersService = OffersService;
exports.OffersService = OffersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Offer)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        settings_service_1.SettingsService])
], OffersService);
//# sourceMappingURL=offers.service.js.map