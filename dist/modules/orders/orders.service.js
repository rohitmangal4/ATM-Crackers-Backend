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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
let OrdersService = class OrdersService {
    orderRepo;
    orderItemRepo;
    cartRepo;
    cartItemRepo;
    productRepo;
    inventoryRepo;
    couponRepo;
    dataSource;
    constructor(orderRepo, orderItemRepo, cartRepo, cartItemRepo, productRepo, inventoryRepo, couponRepo, dataSource) {
        this.orderRepo = orderRepo;
        this.orderItemRepo = orderItemRepo;
        this.cartRepo = cartRepo;
        this.cartItemRepo = cartItemRepo;
        this.productRepo = productRepo;
        this.inventoryRepo = inventoryRepo;
        this.couponRepo = couponRepo;
        this.dataSource = dataSource;
    }
    async findAll(query) {
        const { page, limit, search, sortBy, sortOrder, status, channel } = query;
        const qb = this.orderRepo
            .createQueryBuilder('order')
            .leftJoinAndSelect('order.items', 'items')
            .leftJoinAndSelect('order.user', 'user');
        if (search) {
            qb.andWhere('(order.order_number ILIKE :search OR order.customer_name ILIKE :search OR order.customer_phone ILIKE :search)', { search: `%${search}%` });
        }
        if (status)
            qb.andWhere('order.status = :status', { status });
        if (channel)
            qb.andWhere('order.channel = :channel', { channel });
        qb.orderBy(`order.${sortBy || 'createdAt'}`, sortOrder || 'DESC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async findOne(id) {
        const order = await this.orderRepo.findOne({
            where: { id },
            relations: { items: { product: true }, user: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        return order;
    }
    async findByOrderNumber(orderNumber) {
        const order = await this.orderRepo.findOne({
            where: { orderNumber },
            relations: { items: { product: true }, user: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        return order;
    }
    async findMyOrders(userId, query) {
        const { page, limit, sortOrder } = query;
        const qb = this.orderRepo
            .createQueryBuilder('order')
            .leftJoinAndSelect('order.items', 'items')
            .where('order.user_id = :userId', { userId })
            .orderBy('order.created_at', sortOrder || 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async updateStatus(id, status) {
        const order = await this.findOne(id);
        const validTransitions = {
            PENDING: ['CONFIRMED', 'CANCELLED'],
            CONFIRMED: ['PACKING', 'CANCELLED'],
            PACKING: ['SHIPPED', 'CANCELLED'],
            SHIPPED: ['DELIVERED'],
            DELIVERED: [],
            CANCELLED: [],
        };
        if (!validTransitions[order.status]?.includes(status)) {
            throw new common_1.BadRequestException(`Cannot transition from ${order.status} to ${status}`);
        }
        order.status = status;
        if (status === 'CANCELLED') {
            for (const item of order.items) {
                await this.productRepo.increment({ id: item.productId }, 'stockQuantity', item.quantity);
                await this.inventoryRepo.save({
                    productId: item.productId,
                    type: 'IN',
                    quantity: item.quantity,
                    referenceType: 'ORDER_CANCEL',
                    referenceId: order.id,
                    notes: `Stock restored from cancelled order ${order.orderNumber}`,
                });
            }
        }
        return this.orderRepo.save(order);
    }
    async createOnlineOrder(userId, data) {
        return this.dataSource.transaction(async (manager) => {
            const cart = await manager.findOne(entities_1.Cart, {
                where: { userId },
                relations: { items: { product: true } },
            });
            if (!cart || !cart.items.length) {
                throw new common_1.BadRequestException('Cart is empty');
            }
            for (const item of cart.items) {
                if (item.product.stockQuantity < item.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for ${item.product.name}. Available: ${item.product.stockQuantity}`);
                }
            }
            let subtotal = 0;
            const orderItems = [];
            for (const item of cart.items) {
                const lineTotal = Number(item.product.price) * item.quantity;
                subtotal += lineTotal;
                orderItems.push({
                    productId: item.productId,
                    productName: item.product.name,
                    productPrice: Number(item.product.price),
                    quantity: item.quantity,
                    discountPercent: 0,
                    lineTotal,
                });
            }
            let discountAmount = 0;
            let couponId = null;
            if (data.couponCode) {
                const coupon = await manager.findOne(entities_1.Coupon, {
                    where: { code: data.couponCode, isActive: true },
                });
                if (coupon) {
                    const now = new Date();
                    if (coupon.startDate <= now && coupon.endDate >= now) {
                        if (subtotal >= Number(coupon.minOrderValue)) {
                            if (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) {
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
                }
            }
            const grandTotal = subtotal - discountAmount;
            const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
            const order = manager.create(entities_1.Order, {
                orderNumber,
                userId,
                channel: 'ONLINE',
                status: 'PENDING',
                subtotal,
                discountAmount,
                couponId,
                grandTotal,
                shippingAddress: data.shippingAddress,
                notes: data.notes || null,
            });
            const savedOrder = await manager.save(order);
            for (const item of orderItems) {
                const orderItem = manager.create(entities_1.OrderItem, {
                    ...item,
                    orderId: savedOrder.id,
                });
                await manager.save(orderItem);
            }
            for (const item of cart.items) {
                await manager.decrement(entities_1.Product, { id: item.productId }, 'stockQuantity', item.quantity);
                const invTx = manager.create(entities_1.InventoryTransaction, {
                    productId: item.productId,
                    type: 'OUT',
                    quantity: item.quantity,
                    referenceType: 'ORDER',
                    referenceId: savedOrder.id,
                    notes: `Online order ${orderNumber}`,
                });
                await manager.save(invTx);
            }
            await manager.remove(cart.items);
            return savedOrder;
        });
    }
    async getCart(userId) {
        let cart = await this.cartRepo.findOne({
            where: { userId },
            relations: { items: { product: { images: true } } },
        });
        if (!cart) {
            cart = await this.cartRepo.save({ userId, items: [] });
            cart.items = [];
        }
        return cart;
    }
    async addToCart(userId, productId, quantity = 1) {
        const product = await this.productRepo.findOne({ where: { id: productId, isActive: true } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        let cart = await this.cartRepo.findOne({ where: { userId } });
        if (!cart) {
            cart = await this.cartRepo.save({ userId });
        }
        const existingItem = await this.cartItemRepo.findOne({
            where: { cartId: cart.id, productId },
        });
        if (existingItem) {
            existingItem.quantity += quantity;
            if (existingItem.quantity > product.stockQuantity) {
                throw new common_1.BadRequestException('Insufficient stock');
            }
            await this.cartItemRepo.save(existingItem);
        }
        else {
            if (quantity > product.stockQuantity) {
                throw new common_1.BadRequestException('Insufficient stock');
            }
            await this.cartItemRepo.save({ cartId: cart.id, productId, quantity });
        }
        return this.getCart(userId);
    }
    async updateCartItem(userId, productId, quantity) {
        const cart = await this.cartRepo.findOne({ where: { userId } });
        if (!cart)
            throw new common_1.NotFoundException('Cart not found');
        const item = await this.cartItemRepo.findOne({
            where: { cartId: cart.id, productId },
        });
        if (!item)
            throw new common_1.NotFoundException('Item not in cart');
        if (quantity <= 0) {
            await this.cartItemRepo.remove(item);
        }
        else {
            const product = await this.productRepo.findOne({ where: { id: productId } });
            if (product && quantity > product.stockQuantity) {
                throw new common_1.BadRequestException('Insufficient stock');
            }
            item.quantity = quantity;
            await this.cartItemRepo.save(item);
        }
        return this.getCart(userId);
    }
    async removeFromCart(userId, productId) {
        return this.updateCartItem(userId, productId, 0);
    }
    async clearCart(userId) {
        const cart = await this.cartRepo.findOne({
            where: { userId },
            relations: { items: true },
        });
        if (cart && cart.items.length) {
            await this.cartItemRepo.remove(cart.items);
        }
        return { message: 'Cart cleared' };
    }
    async getOrderStats() {
        const totalOrders = await this.orderRepo.count();
        const pendingOrders = await this.orderRepo.count({ where: { status: 'PENDING' } });
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayOrders = await this.orderRepo
            .createQueryBuilder('order')
            .where('order.created_at >= :today', { today: todayStart })
            .getCount();
        const totalRevenue = await this.orderRepo
            .createQueryBuilder('order')
            .select('SUM(order.grand_total)', 'total')
            .where('order.status != :status', { status: 'CANCELLED' })
            .getRawOne();
        const todayRevenue = await this.orderRepo
            .createQueryBuilder('order')
            .select('SUM(order.grand_total)', 'total')
            .where('order.created_at >= :today', { today: todayStart })
            .andWhere('order.status != :status', { status: 'CANCELLED' })
            .getRawOne();
        return {
            totalOrders,
            pendingOrders,
            todayOrders,
            totalRevenue: Number(totalRevenue?.total || 0),
            todayRevenue: Number(todayRevenue?.total || 0),
        };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.OrderItem)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Cart)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.CartItem)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __param(5, (0, typeorm_1.InjectRepository)(entities_1.InventoryTransaction)),
    __param(6, (0, typeorm_1.InjectRepository)(entities_1.Coupon)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], OrdersService);
//# sourceMappingURL=orders.service.js.map