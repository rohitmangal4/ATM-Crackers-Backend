import { InventoryService } from './inventory.service';
import { PaginationDto } from '../../common/dto';
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
    getStockOverview(query: PaginationDto & {
        lowStockOnly?: boolean;
    }): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Product>>;
    getLowStockCount(): Promise<{
        lowStockCount: number;
    }>;
    getProductHistory(productId: string, query: PaginationDto): Promise<{
        data: import("../../database/entities").InventoryTransaction[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        product: import("../../database/entities").Product;
    }>;
    adjustStock(req: any, body: {
        productId: string;
        type: 'IN' | 'ADJUSTMENT';
        quantity: number;
        notes?: string;
    }): Promise<import("../../database/entities").InventoryTransaction>;
}
