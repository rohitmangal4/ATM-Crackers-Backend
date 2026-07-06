import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboard(): Promise<{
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
    getRecentOrders(limit?: number): Promise<import("../../database/entities").Order[]>;
}
