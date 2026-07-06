import { Repository } from 'typeorm';
import { User, UserAddress, Role } from '../../database/entities';
import { PaginationDto } from '../../common/dto';
export declare class UsersService {
    private readonly userRepo;
    private readonly addressRepo;
    private readonly roleRepo;
    constructor(userRepo: Repository<User>, addressRepo: Repository<UserAddress>, roleRepo: Repository<Role>);
    findAll(query: PaginationDto & {
        roleId?: string;
    }): Promise<import("../../common/dto").PaginatedResponse<User>>;
    findCustomers(query: PaginationDto): Promise<import("../../common/dto").PaginatedResponse<User>>;
    findOne(id: string): Promise<User>;
    update(id: string, data: Partial<User>): Promise<User>;
    toggleActive(id: string): Promise<User>;
    getAddresses(userId: string): Promise<UserAddress[]>;
    addAddress(userId: string, data: Partial<UserAddress>): Promise<UserAddress>;
    updateAddress(addressId: string, data: Partial<UserAddress>): Promise<UserAddress>;
    removeAddress(addressId: string): Promise<{
        message: string;
    }>;
    setDefaultAddress(userId: string, addressId: string): Promise<{
        message: string;
    }>;
    getProfile(userId: string): Promise<User>;
    updateProfile(userId: string, data: Partial<User>): Promise<User>;
}
