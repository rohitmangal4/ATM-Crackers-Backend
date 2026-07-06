import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coupon } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepo: Repository<Coupon>,
  ) {}

  async findAll(query: PaginationDto) {
    const { page, limit, search, sortOrder } = query;

    const qb = this.couponRepo.createQueryBuilder('coupon');

    if (search) {
      qb.where('coupon.code ILIKE :search', { search: `%${search}%` });
    }

    qb.orderBy('coupon.created_at', sortOrder || 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findOne(id: string) {
    const coupon = await this.couponRepo.findOne({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return coupon;
  }

  async create(data: Partial<Coupon>) {
    if (data.code) {
      const existing = await this.couponRepo.findOne({
        where: { code: data.code.toUpperCase() },
      });
      if (existing) throw new ConflictException('Coupon code already exists');
      data.code = data.code.toUpperCase();
    }

    const coupon = this.couponRepo.create(data);
    return this.couponRepo.save(coupon);
  }

  async update(id: string, data: Partial<Coupon>) {
    const coupon = await this.findOne(id);

    if (data.code && data.code !== coupon.code) {
      const existing = await this.couponRepo.findOne({
        where: { code: data.code.toUpperCase() },
      });
      if (existing) throw new ConflictException('Coupon code already exists');
      data.code = data.code.toUpperCase();
    }

    Object.assign(coupon, data);
    return this.couponRepo.save(coupon);
  }

  async remove(id: string) {
    const coupon = await this.findOne(id);
    await this.couponRepo.remove(coupon);
    return { message: 'Coupon deleted successfully' };
  }

  async toggleActive(id: string) {
    const coupon = await this.findOne(id);
    coupon.isActive = !coupon.isActive;
    return this.couponRepo.save(coupon);
  }

  /**
   * Validate a coupon code for checkout
   */
  async validateCoupon(code: string, orderSubtotal: number) {
    const coupon = await this.couponRepo.findOne({
      where: { code: code.toUpperCase(), isActive: true },
    });

    if (!coupon) {
      throw new BadRequestException('Invalid coupon code');
    }

    const now = new Date();
    if (coupon.startDate > now) {
      throw new BadRequestException('Coupon is not yet active');
    }
    if (coupon.endDate < now) {
      throw new BadRequestException('Coupon has expired');
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit reached');
    }
    if (orderSubtotal < Number(coupon.minOrderValue)) {
      throw new BadRequestException(
        `Minimum order value is ₹${coupon.minOrderValue}`,
      );
    }

    let discount = 0;
    if (coupon.discountType === 'PERCENT') {
      discount = orderSubtotal * (Number(coupon.discountValue) / 100);
      if (coupon.maxDiscount) {
        discount = Math.min(discount, Number(coupon.maxDiscount));
      }
    } else {
      discount = Number(coupon.discountValue);
    }

    return {
      valid: true,
      coupon,
      discount: Math.round(discount * 100) / 100,
      grandTotal: Math.round((orderSubtotal - discount) * 100) / 100,
    };
  }
}
