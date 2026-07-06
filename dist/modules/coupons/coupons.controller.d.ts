import { CouponsService } from './coupons.service';
import { PaginationDto } from '../../common/dto';
export declare class CouponsController {
    private readonly couponsService;
    constructor(couponsService: CouponsService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").Coupon>>;
    findOne(id: string): Promise<import("../../database/entities").Coupon>;
    create(body: Partial<any>): Promise<import("../../database/entities").Coupon>;
    update(id: string, body: Partial<any>): Promise<import("../../database/entities").Coupon>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggle(id: string): Promise<import("../../database/entities").Coupon>;
    validate(body: {
        code: string;
        subtotal: number;
    }): Promise<{
        valid: boolean;
        coupon: import("../../database/entities").Coupon;
        discount: number;
        grandTotal: number;
    }>;
}
