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
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
let BillingService = class BillingService {
    orderRepo;
    productRepo;
    inventoryRepo;
    couponRepo;
    dataSource;
    constructor(orderRepo, productRepo, inventoryRepo, couponRepo, dataSource) {
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
        this.inventoryRepo = inventoryRepo;
        this.couponRepo = couponRepo;
        this.dataSource = dataSource;
    }
    async completeSale(dto) {
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('No items in sale');
        }
        return this.dataSource.transaction(async (manager) => {
            const productIds = dto.items.map((i) => i.productId);
            const products = await manager
                .createQueryBuilder(entities_1.Product, 'product')
                .whereInIds(productIds)
                .getMany();
            const productMap = new Map(products.map((p) => [p.id, p]));
            for (const item of dto.items) {
                const product = productMap.get(item.productId);
                if (!product) {
                    throw new common_1.BadRequestException(`Product ${item.productId} not found`);
                }
                if (!product.isActive) {
                    throw new common_1.BadRequestException(`Product "${product.name}" is not active`);
                }
                if (product.stockQuantity < item.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for "${product.name}". Available: ${product.stockQuantity}`);
                }
            }
            let subtotal = 0;
            const orderItems = [];
            for (const item of dto.items) {
                const product = productMap.get(item.productId);
                const discountPercent = item.discountPercent || 0;
                const unitPrice = Number(product.price) * (1 - discountPercent / 100);
                const lineTotal = unitPrice * item.quantity;
                subtotal += lineTotal;
                orderItems.push({
                    productId: item.productId,
                    productName: product.name,
                    productPrice: Number(product.price),
                    quantity: item.quantity,
                    discountPercent,
                    lineTotal,
                });
            }
            let discountAmount = 0;
            let couponId = null;
            if (dto.couponCode) {
                const coupon = await manager.findOne(entities_1.Coupon, {
                    where: { code: dto.couponCode, isActive: true },
                });
                if (coupon) {
                    const now = new Date();
                    if (coupon.startDate <= now &&
                        coupon.endDate >= now &&
                        subtotal >= Number(coupon.minOrderValue) &&
                        (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit)) {
                        if (coupon.discountType === 'PERCENT') {
                            discountAmount = subtotal * (Number(coupon.discountValue) / 100);
                            if (coupon.maxDiscount) {
                                discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount));
                            }
                        }
                        else {
                            discountAmount = Number(coupon.discountValue);
                        }
                        couponId = coupon.id;
                        coupon.usedCount += 1;
                        await manager.save(coupon);
                    }
                }
            }
            const grandTotal = subtotal - discountAmount;
            const orderNumber = `POS-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
            const order = manager.create(entities_1.Order, {
                orderNumber,
                channel: 'OFFLINE',
                status: 'DELIVERED',
                subtotal,
                discountAmount,
                couponId,
                grandTotal,
                customerName: dto.customerName || 'Walk-in Customer',
                customerPhone: dto.customerPhone || null,
                notes: dto.notes || null,
            });
            const savedOrder = await manager.save(order);
            for (const item of orderItems) {
                const oi = manager.create(entities_1.OrderItem, {
                    ...item,
                    orderId: savedOrder.id,
                });
                await manager.save(oi);
            }
            for (const item of dto.items) {
                await manager.decrement(entities_1.Product, { id: item.productId }, 'stockQuantity', item.quantity);
                const invTx = manager.create(entities_1.InventoryTransaction, {
                    productId: item.productId,
                    type: 'OUT',
                    quantity: item.quantity,
                    referenceType: 'POS_SALE',
                    referenceId: savedOrder.id,
                    notes: `POS sale ${orderNumber}`,
                    createdBy: dto.createdBy || null,
                });
                await manager.save(invTx);
            }
            return manager.findOne(entities_1.Order, {
                where: { id: savedOrder.id },
                relations: { items: true },
            });
        });
    }
    async getRecentSales(limit = 10) {
        return this.orderRepo.find({
            where: { channel: 'OFFLINE' },
            relations: { items: true },
            order: { createdAt: 'DESC' },
            take: limit,
        });
    }
    async getSaleById(id) {
        const order = await this.orderRepo.findOne({
            where: { id, channel: 'OFFLINE' },
            relations: { items: { product: true } },
        });
        if (!order)
            throw new common_1.BadRequestException('Sale not found');
        return order;
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.InventoryTransaction)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.Coupon)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], BillingService);
//# sourceMappingURL=billing.service.js.map