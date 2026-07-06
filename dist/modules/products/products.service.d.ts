import { Repository } from 'typeorm';
import { Product, ProductImage, Category } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
import { OffersService } from '../offers/offers.service';
export interface ProductFilterDto extends PaginationDto {
    categoryId?: string;
    isActive?: boolean;
    isFeatured?: boolean;
    minPrice?: number;
    maxPrice?: number;
}
export declare class ProductsService {
    private readonly productRepo;
    private readonly imageRepo;
    private readonly categoryRepo;
    private readonly offersService;
    constructor(productRepo: Repository<Product>, imageRepo: Repository<ProductImage>, categoryRepo: Repository<Category>, offersService: OffersService);
    findAll(query: ProductFilterDto): Promise<import("../../common/dto").PaginatedResponse<any>>;
    findFeatured(limit?: number): Promise<any[]>;
    findByCategory(categorySlug: string, query: PaginationDto): Promise<{
        data: any[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        category: Category;
    }>;
    findOneBySlug(slug: string): Promise<any>;
    findOne(id: string): Promise<Product>;
    create(data: Partial<Product>): Promise<Product>;
    update(id: string, data: Partial<Product>): Promise<Product>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<Product>;
    toggleFeatured(id: string): Promise<Product>;
    addImage(productId: string, imageData: Partial<ProductImage>): Promise<ProductImage>;
    removeImage(imageId: string): Promise<{
        message: string;
    }>;
    setPrimaryImage(productId: string, imageId: string): Promise<{
        message: string;
    }>;
    findLowStock(): Promise<Product[]>;
    quickSearch(term: string, limit?: number): Promise<any[]>;
    findOneWithDiscount(id: string): Promise<any>;
    private applyDiscountsToProduct;
    private applyDiscountsToProducts;
}
