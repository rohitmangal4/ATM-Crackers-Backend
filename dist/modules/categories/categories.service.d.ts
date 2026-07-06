import { Repository } from 'typeorm';
import { Category, Product } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class CategoriesService {
    private readonly categoryRepo;
    private readonly productRepo;
    constructor(categoryRepo: Repository<Category>, productRepo: Repository<Product>);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<Category>>;
    findAllActive(): Promise<{
        productCount: number;
        id: string;
        name: string;
        slug: string;
        description: string | null;
        imageUrl: string | null;
        isActive: boolean;
        sortOrder: number;
        createdAt: Date;
        updatedAt: Date;
        products: Product[];
    }[]>;
    findOneBySlug(slug: string): Promise<Category>;
    findOne(id: string): Promise<Category>;
    create(data: Partial<Category>): Promise<Category>;
    update(id: string, data: Partial<Category>): Promise<Category>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<Category>;
    reorder(ids: string[]): Promise<{
        message: string;
    }>;
}
