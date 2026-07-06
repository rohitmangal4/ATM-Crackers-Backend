import { Repository } from 'typeorm';
import { Offer } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
import { SettingsService } from '../settings/settings.service';
export declare class OffersService {
    private readonly offerRepo;
    private readonly settingsService;
    constructor(offerRepo: Repository<Offer>, settingsService: SettingsService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<Offer>>;
    findActiveOffers(): Promise<Offer[]>;
    findOne(id: string): Promise<Offer>;
    create(data: Partial<Offer>): Promise<Offer>;
    update(id: string, data: Partial<Offer>): Promise<Offer>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<Offer>;
    getDiscountForProduct(productId: string, categoryId: string): Promise<number>;
    getProductDiscountInfo(product: {
        id: string;
        categoryId: string;
        price: number;
    }): Promise<{
        originalPrice: number;
        discountPercent: number;
        discountedPrice: number;
    }>;
}
