import { Repository, DataSource } from 'typeorm';
import { Order, OrderItem, Cart, CartItem, Product, InventoryTransaction, Coupon } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class OrdersService {
    private readonly orderRepo;
    private readonly orderItemRepo;
    private readonly cartRepo;
    private readonly cartItemRepo;
    private readonly productRepo;
    private readonly inventoryRepo;
    private readonly couponRepo;
    private readonly dataSource;
    constructor(orderRepo: Repository<Order>, orderItemRepo: Repository<OrderItem>, cartRepo: Repository<Cart>, cartItemRepo: Repository<CartItem>, productRepo: Repository<Product>, inventoryRepo: Repository<InventoryTransaction>, couponRepo: Repository<Coupon>, dataSource: DataSource);
    findAll(query: PaginationDto & {
        status?: string;
        channel?: string;
    }): Promise<import("../../common/dto").PaginatedResponse<Order>>;
    findOne(id: string): Promise<Order>;
    findByOrderNumber(orderNumber: string): Promise<Order>;
    findMyOrders(userId: string, query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<Order>>;
    updateStatus(id: string, status: string): Promise<Order>;
    createOnlineOrder(userId: string, data: {
        shippingAddress: Record<string, unknown>;
        couponCode?: string;
        notes?: string;
    }): Promise<Order>;
    getCart(userId: string): Promise<Cart>;
    addToCart(userId: string, productId: string, quantity?: number): Promise<Cart>;
    updateCartItem(userId: string, productId: string, quantity: number): Promise<Cart>;
    removeFromCart(userId: string, productId: string): Promise<Cart>;
    clearCart(userId: string): Promise<{
        message: string;
    }>;
    getOrderStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        todayOrders: number;
        totalRevenue: number;
        todayRevenue: number;
    }>;
}
