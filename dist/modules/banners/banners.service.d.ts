import { Repository } from 'typeorm';
import { Banner } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class BannersService {
    private readonly bannerRepo;
    constructor(bannerRepo: Repository<Banner>);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<Banner>>;
    findByPlacement(placement: string): Promise<Banner[]>;
    findOne(id: string): Promise<Banner>;
    create(data: Partial<Banner>): Promise<Banner>;
    update(id: string, data: Partial<Banner>): Promise<Banner>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<Banner>;
    reorder(ids: string[]): Promise<{
        message: string;
    }>;
}
