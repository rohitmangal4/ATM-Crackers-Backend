import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteSetting } from '../../database/entities';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SiteSetting)
    private readonly settingRepo: Repository<SiteSetting>,
  ) {}

  async getAll() {
    const settings = await this.settingRepo.find();
    // Return as key-value map
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }
    return map;
  }

  async get(key: string) {
    const setting = await this.settingRepo.findOne({ where: { key } });
    if (!setting) throw new NotFoundException(`Setting "${key}" not found`);
    return setting;
  }

  async set(key: string, value: unknown, updatedBy?: string) {
    let setting = await this.settingRepo.findOne({ where: { key } });
    if (setting) {
      setting.value = value;
      setting.updatedBy = updatedBy || null;
    } else {
      setting = this.settingRepo.create({ key, value, updatedBy: updatedBy || null });
    }
    return this.settingRepo.save(setting);
  }

  async bulkUpdate(settings: Record<string, unknown>, updatedBy?: string) {
    for (const [key, value] of Object.entries(settings)) {
      await this.set(key, value, updatedBy);
    }
    return this.getAll();
  }

  /**
   * Get global discount percentage (used by product listing)
   */
  async getGlobalDiscount(): Promise<number> {
    try {
      const setting = await this.settingRepo.findOne({
        where: { key: 'global_discount_percent' },
      });
      return setting ? Number(setting.value) : 0;
    } catch {
      return 0;
    }
  }
}
