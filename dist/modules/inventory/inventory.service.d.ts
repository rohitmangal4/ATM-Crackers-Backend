import { Repository, DataSource } from 'typeorm';
import { InventoryTransaction, Product } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class InventoryService {
    private readonly inventoryRepo;
    private readonly productRepo;
    private readonly dataSource;
    constructor(inventoryRepo: Repository<InventoryTransaction>, productRepo: Repository<Product>, dataSource: DataSource);
    getStockOverview(query: PaginationDto & {
        lowStockOnly?: boolean;
    }): Promise<import("../../common/dto").PaginatedResponse<Product>>;
    getProductHistory(productId: string, query: PaginationDto): Promise<{
        data: InventoryTransaction[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        product: Product;
    }>;
    adjustStock(data: {
        productId: string;
        type: 'IN' | 'ADJUSTMENT';
        quantity: number;
        notes?: string;
        createdBy?: string;
    }): Promise<InventoryTransaction>;
    getLowStockCount(): Promise<{
        lowStockCount: number;
    }>;
}
