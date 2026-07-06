import { Repository } from 'typeorm';
import { Order, OrderItem, Product, User, Category } from '../../database/entities';
export declare class AnalyticsService {
    private readonly orderRepo;
    private readonly orderItemRepo;
    private readonly productRepo;
    private readonly userRepo;
    private readonly categoryRepo;
    constructor(orderRepo: Repository<Order>, orderItemRepo: Repository<OrderItem>, productRepo: Repository<Product>, userRepo: Repository<User>, categoryRepo: Repository<Category>);
    getDashboardMetrics(): Promise<{
        totalProducts: number;
        totalCustomers: number;
        totalOrders: number;
        pendingOrders: number;
        totalRevenue: number;
        todayOrders: number;
        todayRevenue: number;
        lowStockProducts: number;
    }>;
    getSalesTrend(days?: number): Promise<{
        date: any;
        orders: number;
        revenue: number;
    }[]>;
    getOrdersByStatus(): Promise<any[]>;
    getChannelComparison(): Promise<any[]>;
    getTopProducts(limit?: number): Promise<any[]>;
    getCategoryPerformance(): Promise<any[]>;
    getRecentOrders(limit?: number): Promise<Order[]>;
}
