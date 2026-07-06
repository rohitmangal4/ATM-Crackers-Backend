import { BannersService } from './banners.service';
import { PaginationDto } from '../../common/dto';
export declare class BannersController {
    private readonly bannersService;
    constructor(bannersService: BannersService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Banner>>;
    findByPlacement(placement: string): Promise<import("../../database/entities").Banner[]>;
    findOne(id: string): Promise<import("../../database/entities").Banner>;
    create(body: Partial<any>): Promise<import("../../database/entities").Banner>;
    update(id: string, body: Partial<any>): Promise<import("../../database/entities").Banner>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggle(id: string): Promise<import("../../database/entities").Banner>;
    reorder(body: {
        ids: string[];
    }): Promise<{
        message: string;
    }>;
}
