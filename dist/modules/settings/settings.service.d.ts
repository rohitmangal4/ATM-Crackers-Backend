import { Repository } from 'typeorm';
import { SiteSetting } from '../../database/entities';
export declare class SettingsService {
    private readonly settingRepo;
    constructor(settingRepo: Repository<SiteSetting>);
    getAll(): Promise<Record<string, unknown>>;
    get(key: string): Promise<SiteSetting>;
    set(key: string, value: unknown, updatedBy?: string): Promise<SiteSetting>;
    bulkUpdate(settings: Record<string, unknown>, updatedBy?: string): Promise<Record<string, unknown>>;
    getGlobalDiscount(): Promise<number>;
}
