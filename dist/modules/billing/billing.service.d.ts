import { Repository, DataSource } from 'typeorm';
import { Order, Product, InventoryTransaction, Coupon } from '../../database/entities';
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
export declare class BillingService {
    private readonly orderRepo;
    private readonly productRepo;
    private readonly inventoryRepo;
    private readonly couponRepo;
    private readonly dataSource;
    constructor(orderRepo: Repository<Order>, productRepo: Repository<Product>, inventoryRepo: Repository<InventoryTransaction>, couponRepo: Repository<Coupon>, dataSource: DataSource);
    completeSale(dto: POSSaleDto): Promise<Order | null>;
    getRecentSales(limit?: number): Promise<Order[]>;
    getSaleById(id: string): Promise<Order>;
}
