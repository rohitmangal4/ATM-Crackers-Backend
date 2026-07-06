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
exports.AnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const analytics_service_1 = require("./analytics.service");
const decorators_1 = require("../../common/decorators");
let AnalyticsController = class AnalyticsController {
    analyticsService;
    constructor(analyticsService) {
        this.analyticsService = analyticsService;
    }
    getDashboard() {
        return this.analyticsService.getDashboardMetrics();
    }
    getSalesTrend(days) {
        return this.analyticsService.getSalesTrend(days);
    }
    getOrdersByStatus() {
        return this.analyticsService.getOrdersByStatus();
    }
    getChannelComparison() {
        return this.analyticsService.getChannelComparison();
    }
    getTopProducts(limit) {
        return this.analyticsService.getTopProducts(limit);
    }
    getCategoryPerformance() {
        return this.analyticsService.getCategoryPerformance();
    }
    getRecentOrders(limit) {
        return this.analyticsService.getRecentOrders(limit);
    }
};
exports.AnalyticsController = AnalyticsController;
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Dashboard summary metrics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getDashboard", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('sales-trend'),
    (0, swagger_1.ApiOperation)({ summary: 'Sales trend over N days' }),
    (0, swagger_1.ApiQuery)({ name: 'days', required: false, type: Number }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getSalesTrend", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('orders-by-status'),
    (0, swagger_1.ApiOperation)({ summary: 'Orders grouped by status' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getOrdersByStatus", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('channel-comparison'),
    (0, swagger_1.ApiOperation)({ summary: 'Online vs Offline revenue comparison' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getChannelComparison", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('top-products'),
    (0, swagger_1.ApiOperation)({ summary: 'Top selling products' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getTopProducts", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('category-performance'),
    (0, swagger_1.ApiOperation)({ summary: 'Category-wise revenue breakdown' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getCategoryPerformance", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN'),
    (0, common_1.Get)('recent-orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Recent orders (dashboard)' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "getRecentOrders", null);
exports.AnalyticsController = AnalyticsController = __decorate([
    (0, swagger_1.ApiTags)('analytics'),
    (0, common_1.Controller)('analytics'),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService])
], AnalyticsController);
//# sourceMappingURL=analytics.controller.js.map