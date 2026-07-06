import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Banner } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner)
    private readonly bannerRepo: Repository<Banner>,
  ) {}

  async findAll(query: PaginationDto) {
    const { page, limit, sortOrder } = query;
    const qb = this.bannerRepo.createQueryBuilder('banner');
    qb.orderBy('banner.sort_order', 'ASC');
    qb.skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findByPlacement(placement: string) {
    return this.bannerRepo.find({
      where: { placement, isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  async findOne(id: string) {
    const banner = await this.bannerRepo.findOne({ where: { id } });
    if (!banner) throw new NotFoundException('Banner not found');
    return banner;
  }

  async create(data: Partial<Banner>) {
    const banner = this.bannerRepo.create(data);
    return this.bannerRepo.save(banner);
  }

  async update(id: string, data: Partial<Banner>) {
    const banner = await this.findOne(id);
    Object.assign(banner, data);
    return this.bannerRepo.save(banner);
  }

  async remove(id: string) {
    const banner = await this.findOne(id);
    await this.bannerRepo.remove(banner);
    return { message: 'Banner deleted successfully' };
  }

  async toggleActive(id: string) {
    const banner = await this.findOne(id);
    banner.isActive = !banner.isActive;
    return this.bannerRepo.save(banner);
  }

  async reorder(ids: string[]) {
    const updates = ids.map((id, index) =>
      this.bannerRepo.update(id, { sortOrder: index + 1 }),
    );
    await Promise.all(updates);
    return { message: 'Banners reordered successfully' };
  }
}
