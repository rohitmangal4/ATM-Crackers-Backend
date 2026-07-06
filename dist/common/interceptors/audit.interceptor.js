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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const audit_service_1 = require("../../modules/audit/audit.service");
const typeorm_1 = require("typeorm");
const entities_1 = require("../../database/entities");
const EntityClassMap = {
    PRODUCT: entities_1.Product,
    CATEGORY: entities_1.Category,
    ORDER: entities_1.Order,
    COUPON: entities_1.Coupon,
    OFFER: entities_1.Offer,
    BANNER: entities_1.Banner,
    SETTING: entities_1.SiteSetting,
    USER: entities_1.User,
};
let AuditInterceptor = class AuditInterceptor {
    auditService;
    dataSource;
    constructor(auditService, dataSource) {
        this.auditService = auditService;
        this.dataSource = dataSource;
    }
    async intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const { method, url, user, ip } = request;
        const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
        if (!isMutation) {
            return next.handle();
        }
        const { entityType, entityId, action } = this.parseRoute(method, url, request);
        if (!entityType || !action) {
            return next.handle();
        }
        const userId = user?.sub || user?.id;
        let oldValues = null;
        if (['UPDATE', 'DELETE', 'STATUS_CHANGE'].includes(action) && entityId) {
            try {
                oldValues = await this.fetchEntity(entityType, entityId);
            }
            catch (err) {
            }
        }
        else if (action === 'UPDATE' && entityType === 'SETTING') {
            try {
                oldValues = await this.fetchSettings();
            }
            catch (err) { }
        }
        return next.handle().pipe((0, operators_1.tap)(async (responseBody) => {
            try {
                let resolvedEntityId = entityId;
                const newValues = responseBody;
                if (action === 'CREATE' && responseBody && responseBody.id) {
                    resolvedEntityId = responseBody.id;
                }
                await this.auditService.log({
                    userId: userId || undefined,
                    action,
                    entityType,
                    entityId: resolvedEntityId || undefined,
                    oldValues: oldValues || undefined,
                    newValues: newValues || undefined,
                    ipAddress: ip || request.headers['x-forwarded-for'] || undefined,
                });
            }
            catch (err) {
                console.error('Audit logging failed:', err);
            }
        }));
    }
    parseRoute(method, url, request) {
        const cleanUrl = url.split('?')[0];
        const parts = cleanUrl.split('/').filter(Boolean);
        if (parts[0] === 'api') {
            parts.shift();
        }
        if (parts.length === 0)
            return { entityType: null, entityId: null, action: null };
        const firstSegment = parts[0].toLowerCase();
        let entityType = null;
        let entityId = null;
        let action = null;
        if (firstSegment === 'products')
            entityType = 'PRODUCT';
        else if (firstSegment === 'categories')
            entityType = 'CATEGORY';
        else if (firstSegment === 'orders')
            entityType = 'ORDER';
        else if (firstSegment === 'coupons')
            entityType = 'COUPON';
        else if (firstSegment === 'offers')
            entityType = 'OFFER';
        else if (firstSegment === 'banners')
            entityType = 'BANNER';
        else if (firstSegment === 'settings')
            entityType = 'SETTING';
        else if (firstSegment === 'users')
            entityType = 'USER';
        else if (firstSegment === 'billing' && parts[1] === 'complete-sale') {
            entityType = 'ORDER';
            action = 'CREATE';
        }
        if (!action) {
            if (method === 'POST')
                action = 'CREATE';
            else if (method === 'PUT' || method === 'PATCH') {
                if (cleanUrl.includes('/status')) {
                    action = 'STATUS_CHANGE';
                }
                else {
                    action = 'UPDATE';
                }
            }
            else if (method === 'DELETE')
                action = 'DELETE';
        }
        if (entityType && parts.length > 1) {
            const potentialId = parts[1];
            if (potentialId && potentialId !== 'complete-sale' && potentialId !== 'reorder' && potentialId !== 'adjust') {
                entityId = potentialId;
            }
        }
        return { entityType, entityId, action };
    }
    async fetchEntity(entityType, entityId) {
        const entityClass = EntityClassMap[entityType];
        if (!entityClass)
            return null;
        const repo = this.dataSource.getRepository(entityClass);
        return repo.findOneBy({ id: entityId });
    }
    async fetchSettings() {
        const repo = this.dataSource.getRepository(entities_1.SiteSetting);
        const settings = await repo.find();
        const map = {};
        for (const s of settings) {
            map[s.key] = s.value;
        }
        return map;
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [audit_service_1.AuditService,
        typeorm_1.DataSource])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map