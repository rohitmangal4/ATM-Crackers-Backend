import { OrdersService } from './orders.service';
import { PaginationDto } from '../../common/dto';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    findAll(query: PaginationDto & {
        status?: string;
        channel?: string;
    }): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Order>>;
    getStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        todayOrders: number;
        totalRevenue: number;
        todayRevenue: number;
    }>;
    findOne(id: string): Promise<import("../../database/entities").Order>;
    updateStatus(id: string, body: {
        status: string;
    }): Promise<import("../../database/entities").Order>;
    findMyOrders(req: any, query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Order>>;
    trackOrder(orderNumber: string): Promise<import("../../database/entities").Order>;
    checkout(req: any, body: {
        shippingAddress: Record<string, unknown>;
        couponCode?: string;
        notes?: string;
    }): Promise<import("../../database/entities").Order>;
    getCart(req: any): Promise<import("../../database/entities").Cart>;
    addToCart(req: any, body: {
        productId: string;
        quantity?: number;
    }): Promise<import("../../database/entities").Cart>;
    updateCartItem(req: any, body: {
        productId: string;
        quantity: number;
    }): Promise<import("../../database/entities").Cart>;
    removeFromCart(req: any, productId: string): Promise<import("../../database/entities").Cart>;
    clearCart(req: any): Promise<{
        message: string;
    }>;
}
