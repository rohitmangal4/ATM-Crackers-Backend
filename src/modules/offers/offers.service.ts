import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Offer } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class OffersService {
  constructor(
    @InjectRepository(Offer)
    private readonly offerRepo: Repository<Offer>,
    private readonly settingsService: SettingsService,
  ) {}

  async findAll(query: PaginationDto) {
    const { page, limit, search, sortOrder } = query;

    const qb = this.offerRepo.createQueryBuilder('offer');

    if (search) {
      qb.where('offer.title ILIKE :search', { search: `%${search}%` });
    }

    qb.orderBy('offer.created_at', sortOrder || 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findActiveOffers() {
    const now = new Date();
    return this.offerRepo.find({
      where: {
        isActive: true,
        startDate: LessThanOrEqual(now),
        endDate: MoreThanOrEqual(now),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const offer = await this.offerRepo.findOne({ where: { id } });
    if (!offer) throw new NotFoundException('Offer not found');
    return offer;
  }

  async create(data: Partial<Offer>) {
    const offer = this.offerRepo.create(data);
    return this.offerRepo.save(offer);
  }

  async update(id: string, data: Partial<Offer>) {
    const offer = await this.findOne(id);
    Object.assign(offer, data);
    return this.offerRepo.save(offer);
  }

  async remove(id: string) {
    const offer = await this.findOne(id);
    await this.offerRepo.remove(offer);
    return { message: 'Offer deleted successfully' };
  }

  async toggleActive(id: string) {
    const offer = await this.findOne(id);
    offer.isActive = !offer.isActive;
    return this.offerRepo.save(offer);
  }

  /**
   * Get applicable discount for a product/category
   */
  async getDiscountForProduct(productId: string, categoryId: string): Promise<number> {
    const now = new Date();
    const offers = await this.offerRepo.find({
      where: [
        { applicableType: 'PRODUCT', applicableId: productId, isActive: true },
        { applicableType: 'CATEGORY', applicableId: categoryId, isActive: true },
        { applicableType: 'ALL', isActive: true },
      ],
    });

    const activeOffers = offers.filter(
      (o) => o.startDate <= now && o.endDate >= now,
    );

    if (activeOffers.length === 0) return 0;

    // Return the highest discount
    return Math.max(...activeOffers.map((o) => Number(o.discountPercent)));
  }

  /**
   * Get dynamic discount info for a product
   */
  async getProductDiscountInfo(product: { id: string; categoryId: string; price: number }) {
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
}
