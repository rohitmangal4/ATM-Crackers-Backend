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
exports.CouponsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
let CouponsService = class CouponsService {
    couponRepo;
    constructor(couponRepo) {
        this.couponRepo = couponRepo;
    }
    async findAll(query) {
        const { page, limit, search, sortOrder } = query;
        const qb = this.couponRepo.createQueryBuilder('coupon');
        if (search) {
            qb.where('coupon.code ILIKE :search', { search: `%${search}%` });
        }
        qb.orderBy('coupon.created_at', sortOrder || 'DESC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async findOne(id) {
        const coupon = await this.couponRepo.findOne({ where: { id } });
        if (!coupon)
            throw new common_1.NotFoundException('Coupon not found');
        return coupon;
    }
    async create(data) {
        if (data.code) {
            const existing = await this.couponRepo.findOne({
                where: { code: data.code.toUpperCase() },
            });
            if (existing)
                throw new common_1.ConflictException('Coupon code already exists');
            data.code = data.code.toUpperCase();
        }
        const coupon = this.couponRepo.create(data);
        return this.couponRepo.save(coupon);
    }
    async update(id, data) {
        const coupon = await this.findOne(id);
        if (data.code && data.code !== coupon.code) {
            const existing = await this.couponRepo.findOne({
                where: { code: data.code.toUpperCase() },
            });
            if (existing)
                throw new common_1.ConflictException('Coupon code already exists');
            data.code = data.code.toUpperCase();
        }
        Object.assign(coupon, data);
        return this.couponRepo.save(coupon);
    }
    async remove(id) {
        const coupon = await this.findOne(id);
        await this.couponRepo.remove(coupon);
        return { message: 'Coupon deleted successfully' };
    }
    async toggleActive(id) {
        const coupon = await this.findOne(id);
        coupon.isActive = !coupon.isActive;
        return this.couponRepo.save(coupon);
    }
    async validateCoupon(code, orderSubtotal) {
        const coupon = await this.couponRepo.findOne({
            where: { code: code.toUpperCase(), isActive: true },
        });
        if (!coupon) {
            throw new common_1.BadRequestException('Invalid coupon code');
        }
        const now = new Date();
        if (coupon.startDate > now) {
            throw new common_1.BadRequestException('Coupon is not yet active');
        }
        if (coupon.endDate < now) {
            throw new common_1.BadRequestException('Coupon has expired');
        }
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            throw new common_1.BadRequestException('Coupon usage limit reached');
        }
        if (orderSubtotal < Number(coupon.minOrderValue)) {
            throw new common_1.BadRequestException(`Minimum order value is ₹${coupon.minOrderValue}`);
        }
        let discount = 0;
        if (coupon.discountType === 'PERCENT') {
            discount = orderSubtotal * (Number(coupon.discountValue) / 100);
            if (coupon.maxDiscount) {
                discount = Math.min(discount, Number(coupon.maxDiscount));
            }
        }
        else {
            discount = Number(coupon.discountValue);
        }
        return {
            valid: true,
            coupon,
            discount: Math.round(discount * 100) / 100,
            grandTotal: Math.round((orderSubtotal - discount) * 100) / 100,
        };
    }
};
exports.CouponsService = CouponsService;
exports.CouponsService = CouponsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Coupon)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CouponsService);
//# sourceMappingURL=coupons.service.js.map