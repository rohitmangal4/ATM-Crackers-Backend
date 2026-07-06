import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderItem, Product, User, Category } from '../../database/entities';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  /**
   * Dashboard summary metrics
   */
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

  /**
   * Sales trend (daily revenue for last N days)
   */
  async getSalesTrend(days: number = 30) {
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

  /**
   * Orders by status breakdown
   */
  async getOrdersByStatus() {
    return this.orderRepo
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(order.id)', 'count')
      .groupBy('order.status')
      .getRawMany();
  }

  /**
   * Channel comparison (ONLINE vs OFFLINE)
   */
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

  /**
   * Top selling products
   */
  async getTopProducts(limit: number = 10) {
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

  /**
   * Category performance
   */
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

  /**
   * Recent orders (for dashboard)
   */
  async getRecentOrders(limit: number = 5) {
    return this.orderRepo.find({
      relations: { items: true, user: true },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
