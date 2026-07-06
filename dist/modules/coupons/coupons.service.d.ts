import { Repository } from 'typeorm';
import { Coupon } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class CouponsService {
    private readonly couponRepo;
    constructor(couponRepo: Repository<Coupon>);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<Coupon>>;
    findOne(id: string): Promise<Coupon>;
    create(data: Partial<Coupon>): Promise<Coupon>;
    update(id: string, data: Partial<Coupon>): Promise<Coupon>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleActive(id: string): Promise<Coupon>;
    validateCoupon(code: string, orderSubtotal: number): Promise<{
        valid: boolean;
        coupon: Coupon;
        discount: number;
        grandTotal: number;
    }>;
}
