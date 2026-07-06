import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order, OrderItem, Product, InventoryTransaction, Coupon } from '../../database/entities';

export interface POSItem {
  productId: string;
  quantity: number;
  discountPercent?: number;
}

export interface POSSaleDto {
  items: POSItem[];
  customerName?: string;
  customerPhone?: string;
  couponCode?: string;
  notes?: string;
  createdBy?: string;
}

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(InventoryTransaction)
    private readonly inventoryRepo: Repository<InventoryTransaction>,
    @InjectRepository(Coupon)
    private readonly couponRepo: Repository<Coupon>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Complete a POS sale atomically:
   * 1. Validate stock
   * 2. Create order (channel=OFFLINE, status=DELIVERED)
   * 3. Create order items
   * 4. Decrement stock
   * 5. Create inventory OUT transactions
   * 6. Apply coupon if provided
   */
  async completeSale(dto: POSSaleDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('No items in sale');
    }

    return this.dataSource.transaction(async (manager) => {
      // Fetch all products
      const productIds = dto.items.map((i) => i.productId);
      const products = await manager
        .createQueryBuilder(Product, 'product')
        .whereInIds(productIds)
        .getMany();

      const productMap = new Map(products.map((p) => [p.id, p]));

      // Validate all products exist and have stock
      for (const item of dto.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new BadRequestException(`Product ${item.productId} not found`);
        }
        if (!product.isActive) {
          throw new BadRequestException(`Product "${product.name}" is not active`);
        }
        if (product.stockQuantity < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}`,
          );
        }
      }

      // Calculate totals
      let subtotal = 0;
      const orderItems: Partial<OrderItem>[] = [];

      for (const item of dto.items) {
        const product = productMap.get(item.productId)!;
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

      // Apply coupon if provided
      let discountAmount = 0;
      let couponId: string | null = null;

      if (dto.couponCode) {
        const coupon = await manager.findOne(Coupon, {
          where: { code: dto.couponCode, isActive: true },
        });

        if (coupon) {
          const now = new Date();
          if (
            coupon.startDate <= now &&
            coupon.endDate >= now &&
            subtotal >= Number(coupon.minOrderValue) &&
            (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit)
          ) {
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

      const grandTotal = subtotal - discountAmount;
      const orderNumber = `POS-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      // Create order (OFFLINE + auto-DELIVERED for POS)
      const order = manager.create(Order, {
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

      // Create order items
      for (const item of orderItems) {
        const oi = manager.create(OrderItem, {
          ...item,
          orderId: savedOrder.id,
        });
        await manager.save(oi);
      }

      // Decrement stock + inventory transactions
      for (const item of dto.items) {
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
          referenceType: 'POS_SALE',
          referenceId: savedOrder.id,
          notes: `POS sale ${orderNumber}`,
          createdBy: dto.createdBy || null,
        });
        await manager.save(invTx);
      }

      // Return order with items for invoice
      return manager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: { items: true },
      });
    });
  }

  /**
   * Get recent POS sales for the billing screen
   */
  async getRecentSales(limit: number = 10) {
    return this.orderRepo.find({
      where: { channel: 'OFFLINE' },
      relations: { items: true },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get POS sale by ID (for reprint invoice)
   */
  async getSaleById(id: string) {
    const order = await this.orderRepo.findOne({
      where: { id, channel: 'OFFLINE' },
      relations: { items: { product: true } },
    });
    if (!order) throw new BadRequestException('Sale not found');
    return order;
  }
}
