import { CategoriesService } from './categories.service';
import { PaginationDto } from '../../common/dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Category>>;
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
        products: import("../../database/entities").Product[];
    }[]>;
    findBySlug(slug: string): Promise<import("../../database/entities").Category>;
    findOne(id: string): Promise<import("../../database/entities").Category>;
    create(body: Partial<any>): Promise<import("../../database/entities").Category>;
    update(id: string, body: Partial<any>): Promise<import("../../database/entities").Category>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<import("../../database/entities").Category>;
    reorder(body: {
        ids: string[];
    }): Promise<{
        message: string;
    }>;
}
