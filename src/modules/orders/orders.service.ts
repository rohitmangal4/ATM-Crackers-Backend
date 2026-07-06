import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
  Order, OrderItem, Cart, CartItem,
  Product, InventoryTransaction, Coupon,
} from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(InventoryTransaction)
    private readonly inventoryRepo: Repository<InventoryTransaction>,
    @InjectRepository(Coupon)
    private readonly couponRepo: Repository<Coupon>,
    private readonly dataSource: DataSource,
  ) {}

  // =================== ORDER MANAGEMENT ===================

  async findAll(query: PaginationDto & { status?: string; channel?: string }) {
    const { page, limit, search, sortBy, sortOrder, status, channel } = query;

    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.user', 'user');

    if (search) {
      qb.andWhere(
        '(order.order_number ILIKE :search OR order.customer_name ILIKE :search OR order.customer_phone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) qb.andWhere('order.status = :status', { status });
    if (channel) qb.andWhere('order.channel = :channel', { channel });

    qb.orderBy(`order.${sortBy || 'createdAt'}`, sortOrder || 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findOne(id: string) {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: { items: { product: true }, user: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findByOrderNumber(orderNumber: string) {
    const order = await this.orderRepo.findOne({
      where: { orderNumber },
      relations: { items: { product: true }, user: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findMyOrders(userId: string, query: PaginationDto) {
    const { page, limit, sortOrder } = query;

    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .where('order.user_id = :userId', { userId })
      .orderBy('order.created_at', sortOrder || 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async updateStatus(id: string, status: string) {
    const order = await this.findOne(id);
    const validTransitions: Record<string, string[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PACKING', 'CANCELLED'],
      PACKING: ['SHIPPED', 'CANCELLED'],
      SHIPPED: ['DELIVERED'],
      DELIVERED: [],
      CANCELLED: [],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from ${order.status} to ${status}`,
      );
    }

    order.status = status;

    // If cancelling, restore stock
    if (status === 'CANCELLED') {
      for (const item of order.items) {
        await this.productRepo.increment(
          { id: item.productId },
          'stockQuantity',
          item.quantity,
        );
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

  // =================== CHECKOUT (Online) ===================

  async createOnlineOrder(
    userId: string,
    data: {
      shippingAddress: Record<string, unknown>;
      couponCode?: string;
      notes?: string;
    },
  ) {
    return this.dataSource.transaction(async (manager) => {
      // Get cart
      const cart = await manager.findOne(Cart, {
        where: { userId },
        relations: { items: { product: true } },
      });

      if (!cart || !cart.items.length) {
        throw new BadRequestException('Cart is empty');
      }

      // Validate stock
      for (const item of cart.items) {
        if (item.product.stockQuantity < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${item.product.name}. Available: ${item.product.stockQuantity}`,
          );
        }
      }

      // Calculate totals
      let subtotal = 0;
      const orderItems: Partial<OrderItem>[] = [];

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

      // Apply coupon if provided
      let discountAmount = 0;
      let couponId: string | null = null;

      if (data.couponCode) {
        const coupon = await manager.findOne(Coupon, {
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
                } else {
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

      // Create order
      const order = manager.create(Order, {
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

      // Create order items
      for (const item of orderItems) {
        const orderItem = manager.create(OrderItem, {
          ...item,
          orderId: savedOrder.id,
        });
        await manager.save(orderItem);
      }

      // Decrement stock + create inventory transactions atomically
      for (const item of cart.items) {
        await manager.decrement(
          Product,
          { id: item.productId },
          'stockQuantity',
          item.quantity,
        );
        const invTx = manager.create(InventoryTransaction, {
          productId: item.productId,
          type: 'OUT',
          quantity: item.quantity,
          referenceType: 'ORDER',
          referenceId: savedOrder.id,
          notes: `Online order ${orderNumber}`,
        });
        await manager.save(invTx);
      }

      // Clear cart
      await manager.remove(cart.items);

      return savedOrder;
    });
  }

  // =================== CART ===================

  async getCart(userId: string) {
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

  async addToCart(userId: string, productId: string, quantity: number = 1) {
    const product = await this.productRepo.findOne({ where: { id: productId, isActive: true } });
    if (!product) throw new NotFoundException('Product not found');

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
        throw new BadRequestException('Insufficient stock');
      }
      await this.cartItemRepo.save(existingItem);
    } else {
      if (quantity > product.stockQuantity) {
        throw new BadRequestException('Insufficient stock');
      }
      await this.cartItemRepo.save({ cartId: cart.id, productId, quantity });
    }

    return this.getCart(userId);
  }

  async updateCartItem(userId: string, productId: string, quantity: number) {
    const cart = await this.cartRepo.findOne({ where: { userId } });
    if (!cart) throw new NotFoundException('Cart not found');

    const item = await this.cartItemRepo.findOne({
      where: { cartId: cart.id, productId },
    });
    if (!item) throw new NotFoundException('Item not in cart');

    if (quantity <= 0) {
      await this.cartItemRepo.remove(item);
    } else {
      const product = await this.productRepo.findOne({ where: { id: productId } });
      if (product && quantity > product.stockQuantity) {
        throw new BadRequestException('Insufficient stock');
      }
      item.quantity = quantity;
      await this.cartItemRepo.save(item);
    }

    return this.getCart(userId);
  }

  async removeFromCart(userId: string, productId: string) {
    return this.updateCartItem(userId, productId, 0);
  }

  async clearCart(userId: string) {
    const cart = await this.cartRepo.findOne({
      where: { userId },
      relations: { items: true },
    });
    if (cart && cart.items.length) {
      await this.cartItemRepo.remove(cart.items);
    }
    return { message: 'Cart cleared' };
  }

  // =================== STATS ===================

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
}
