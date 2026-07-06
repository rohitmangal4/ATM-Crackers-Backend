import { OffersService } from './offers.service';
import { PaginationDto } from '../../common/dto';
export declare class OffersController {
    private readonly offersService;
    constructor(offersService: OffersService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Offer>>;
    findActive(): Promise<import("../../database/entities").Offer[]>;
    findOne(id: string): Promise<import("../../database/entities").Offer>;
    create(body: Partial<any>): Promise<import("../../database/entities").Offer>;
    update(id: string, body: Partial<any>): Promise<import("../../database/entities").Offer>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggle(id: string): Promise<import("../../database/entities").Offer>;
}
