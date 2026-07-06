"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
let UsersService = class UsersService {
    userRepo;
    addressRepo;
    roleRepo;
    constructor(userRepo, addressRepo, roleRepo) {
        this.userRepo = userRepo;
        this.addressRepo = addressRepo;
        this.roleRepo = roleRepo;
    }
    async findAll(query) {
        const { page, limit, search, sortBy, sortOrder, roleId } = query;
        const qb = this.userRepo
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'role');
        if (search) {
            qb.andWhere('(user.name ILIKE :search OR user.email ILIKE :search OR user.phone ILIKE :search)', { search: `%${search}%` });
        }
        if (roleId) {
            qb.andWhere('user.role_id = :roleId', { roleId });
        }
        qb.orderBy(`user.${sortBy || 'createdAt'}`, sortOrder || 'DESC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async findCustomers(query) {
        const customerRole = await this.roleRepo.findOne({ where: { name: 'CUSTOMER' } });
        return this.findAll({ ...query, roleId: customerRole?.id });
    }
    async findOne(id) {
        const user = await this.userRepo.findOne({
            where: { id },
            relations: { role: true, addresses: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async update(id, data) {
        const user = await this.findOne(id);
        Object.assign(user, data);
        return this.userRepo.save(user);
    }
    async toggleActive(id) {
        const user = await this.findOne(id);
        user.isActive = !user.isActive;
        return this.userRepo.save(user);
    }
    async getAddresses(userId) {
        return this.addressRepo.find({
            where: { userId },
            order: { isDefault: 'DESC', createdAt: 'DESC' },
        });
    }
    async addAddress(userId, data) {
        await this.findOne(userId);
        if (data.isDefault) {
            await this.addressRepo.update({ userId }, { isDefault: false });
        }
        const address = this.addressRepo.create({ ...data, userId });
        return this.addressRepo.save(address);
    }
    async updateAddress(addressId, data) {
        const address = await this.addressRepo.findOne({ where: { id: addressId } });
        if (!address)
            throw new common_1.NotFoundException('Address not found');
        if (data.isDefault) {
            await this.addressRepo.update({ userId: address.userId }, { isDefault: false });
        }
        Object.assign(address, data);
        return this.addressRepo.save(address);
    }
    async removeAddress(addressId) {
        const address = await this.addressRepo.findOne({ where: { id: addressId } });
        if (!address)
            throw new common_1.NotFoundException('Address not found');
        await this.addressRepo.remove(address);
        return { message: 'Address deleted successfully' };
    }
    async setDefaultAddress(userId, addressId) {
        await this.addressRepo.update({ userId }, { isDefault: false });
        await this.addressRepo.update(addressId, { isDefault: true });
        return { message: 'Default address updated' };
    }
    async getProfile(userId) {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: { role: true, addresses: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async updateProfile(userId, data) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        if (data.name)
            user.name = data.name;
        if (data.email)
            user.email = data.email;
        if (data.avatarUrl !== undefined)
            user.avatarUrl = data.avatarUrl;
        return this.userRepo.save(user);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.UserAddress)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Role)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map