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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
let AnalyticsService = class AnalyticsService {
    orderRepo;
    orderItemRepo;
    productRepo;
    userRepo;
    categoryRepo;
    constructor(orderRepo, orderItemRepo, productRepo, userRepo, categoryRepo) {
        this.orderRepo = orderRepo;
        this.orderItemRepo = orderItemRepo;
        this.productRepo = productRepo;
        this.userRepo = userRepo;
        this.categoryRepo = categoryRepo;
    }
    async getDashboardMetrics() {
        const totalProducts = await this.productRepo.count({ where: { isActive: true } });
        const totalCustomers = await this.userRepo
            .createQueryBuilder('user')
            .innerJoin('user.role', 'role')
            .where('role.name = :name', { name: 'CUSTOMER' })
            .getCount();
        const totalOrders = await this.orderRepo.count();
        const pendingOrders = await this.orderRepo.count({ where: { status: 'PENDING' } });
        const revenueResult = await this.orderRepo
            .createQueryBuilder('order')
            .select('SUM(order.grand_total)', 'total')
            .where('order.status != :status', { status: 'CANCELLED' })
            .getRawOne();
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayOrders = await this.orderRepo
            .createQueryBuilder('order')
            .where('order.created_at >= :today', { today: todayStart })
            .getCount();
        const todayRevenue = await this.orderRepo
            .createQueryBuilder('order')
            .select('SUM(order.grand_total)', 'total')
            .where('order.created_at >= :today', { today: todayStart })
            .andWhere('order.status != :status', { status: 'CANCELLED' })
            .getRawOne();
        const lowStock = await this.productRepo
            .createQueryBuilder('product')
            .where('product.stock_quantity <= product.low_stock_threshold')
            .andWhere('product.is_active = true')
            .getCount();
        return {
            totalProducts,
            totalCustomers,
            totalOrders,
            pendingOrders,
            totalRevenue: Number(revenueResult?.total || 0),
            todayOrders,
            todayRevenue: Number(todayRevenue?.total || 0),
            lowStockProducts: lowStock,
        };
    }
    async getSalesTrend(days = 30) {
        const result = await this.orderRepo
            .createQueryBuilder('order')
            .select("DATE(order.created_at)", 'date')
            .addSelect('COUNT(order.id)', 'orders')
            .addSelect('SUM(order.grand_total)', 'revenue')
            .where('order.created_at >= NOW() - INTERVAL :days DAY', { days: `${days}` })
            .andWhere('order.status != :status', { status: 'CANCELLED' })
            .groupBy("DATE(order.created_at)")
            .orderBy('date', 'ASC')
            .getRawMany();
        return result.map((r) => ({
            date: r.date,
            orders: parseInt(r.orders),
            revenue: parseFloat(r.revenue || '0'),
        }));
    }
    async getOrdersByStatus() {
        return this.orderRepo
            .createQueryBuilder('order')
            .select('order.status', 'status')
            .addSelect('COUNT(order.id)', 'count')
            .groupBy('order.status')
            .getRawMany();
    }
    async getChannelComparison() {
        return this.orderRepo
            .createQueryBuilder('order')
            .select('order.channel', 'channel')
            .addSelect('COUNT(order.id)', 'orders')
            .addSelect('SUM(order.grand_total)', 'revenue')
            .where('order.status != :status', { status: 'CANCELLED' })
            .groupBy('order.channel')
            .getRawMany();
    }
    async getTopProducts(limit = 10) {
        return this.orderItemRepo
            .createQueryBuilder('item')
            .select('item.product_id', 'productId')
            .addSelect('item.product_name', 'productName')
            .addSelect('SUM(item.quantity)', 'totalQuantity')
            .addSelect('SUM(item.line_total)', 'totalRevenue')
            .innerJoin('item.order', 'order')
            .where('order.status != :status', { status: 'CANCELLED' })
            .groupBy('item.product_id')
            .addGroupBy('item.product_name')
            .orderBy('SUM(item.quantity)', 'DESC')
            .limit(limit)
            .getRawMany();
    }
    async getCategoryPerformance() {
        return this.orderItemRepo
            .createQueryBuilder('item')
            .select('category.name', 'categoryName')
            .addSelect('SUM(item.quantity)', 'totalQuantity')
            .addSelect('SUM(item.line_total)', 'totalRevenue')
            .innerJoin('item.product', 'product')
            .innerJoin('product.category', 'category')
            .innerJoin('item.order', 'order')
            .where('order.status != :status', { status: 'CANCELLED' })
            .groupBy('category.name')
            .orderBy('SUM(item.line_total)', 'DESC')
            .getRawMany();
    }
    async getRecentOrders(limit = 5) {
        return this.orderRepo.find({
            relations: { items: true, user: true },
            order: { createdAt: 'DESC' },
            take: limit,
        });
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.OrderItem)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map