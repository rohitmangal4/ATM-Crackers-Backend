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
exports.SettingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
let SettingsService = class SettingsService {
    settingRepo;
    constructor(settingRepo) {
        this.settingRepo = settingRepo;
    }
    async getAll() {
        const settings = await this.settingRepo.find();
        const map = {};
        for (const s of settings) {
            map[s.key] = s.value;
        }
        return map;
    }
    async get(key) {
        const setting = await this.settingRepo.findOne({ where: { key } });
        if (!setting)
            throw new common_1.NotFoundException(`Setting "${key}" not found`);
        return setting;
    }
    async set(key, value, updatedBy) {
        let setting = await this.settingRepo.findOne({ where: { key } });
        if (setting) {
            setting.value = value;
            setting.updatedBy = updatedBy || null;
        }
        else {
            setting = this.settingRepo.create({ key, value, updatedBy: updatedBy || null });
        }
        return this.settingRepo.save(setting);
    }
    async bulkUpdate(settings, updatedBy) {
        for (const [key, value] of Object.entries(settings)) {
            await this.set(key, value, updatedBy);
        }
        return this.getAll();
    }
    async getGlobalDiscount() {
        try {
            const setting = await this.settingRepo.findOne({
                where: { key: 'global_discount_percent' },
            });
            return setting ? Number(setting.value) : 0;
        }
        catch {
            return 0;
        }
    }
};
exports.SettingsService = SettingsService;
exports.SettingsService = SettingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.SiteSetting)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SettingsService);
//# sourceMappingURL=settings.service.js.map