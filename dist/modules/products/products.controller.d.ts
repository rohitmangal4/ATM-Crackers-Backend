import { ProductsService } from './products.service';
import { PaginationDto } from '../../common/dto';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<any>>;
    findFeatured(limit?: number): Promise<any[]>;
    findLowStock(): Promise<import("../../database/entities").Product[]>;
    quickSearch(term: string, limit?: number): Promise<any[]>;
    findByCategory(slug: string, query: PaginationDto): Promise<{
        data: any[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        category: import("../../database/entities").Category;
    }>;
    findBySlug(slug: string): Promise<any>;
    findOne(id: string): Promise<any>;
    create(body: Partial<any>): Promise<import("../../database/entities").Product>;
    update(id: string, body: Partial<any>): Promise<import("../../database/entities").Product>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<import("../../database/entities").Product>;
    toggleFeatured(id: string): Promise<import("../../database/entities").Product>;
    addImage(id: string, body: Partial<any>): Promise<import("../../database/entities").ProductImage>;
    removeImage(imageId: string): Promise<{
        message: string;
    }>;
    setPrimaryImage(id: string, imageId: string): Promise<{
        message: string;
    }>;
}
