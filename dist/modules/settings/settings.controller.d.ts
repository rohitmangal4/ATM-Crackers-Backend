import { SettingsService } from './settings.service';
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    getAll(): Promise<Record<string, unknown>>;
    get(key: string): Promise<import("../../database/entities").SiteSetting>;
    set(key: string, body: {
        value: unknown;
    }, req: any): Promise<import("../../database/entities").SiteSetting>;
    bulkUpdate(body: Record<string, unknown>, req: any): Promise<Record<string, unknown>>;
}
