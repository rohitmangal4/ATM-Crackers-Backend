import { UsersService } from './users.service';
import { PaginationDto } from '../../common/dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").User>>;
    findCustomers(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<import("../../database/entities").User>>;
    findOne(id: string): Promise<import("../../database/entities").User>;
    update(id: string, body: Partial<any>): Promise<import("../../database/entities").User>;
    toggleActive(id: string): Promise<import("../../database/entities").User>;
    getProfile(req: any): Promise<import("../../database/entities").User>;
    updateProfile(req: any, body: Partial<any>): Promise<import("../../database/entities").User>;
    getAddresses(req: any): Promise<import("../../database/entities").UserAddress[]>;
    addAddress(req: any, body: Partial<any>): Promise<import("../../database/entities").UserAddress>;
    updateAddress(addressId: string, body: Partial<any>): Promise<import("../../database/entities").UserAddress>;
    removeAddress(addressId: string): Promise<{
        message: string;
    }>;
    setDefault(req: any, addressId: string): Promise<{
        message: string;
    }>;
}
