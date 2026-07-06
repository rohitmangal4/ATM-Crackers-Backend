import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserAddress, Role } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(UserAddress)
    private readonly addressRepo: Repository<UserAddress>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async findAll(query: PaginationDto & { roleId?: string }) {
    const { page, limit, search, sortBy, sortOrder, roleId } = query;

    const qb = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role');

    if (search) {
      qb.andWhere(
        '(user.name ILIKE :search OR user.email ILIKE :search OR user.phone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (roleId) {
      qb.andWhere('user.role_id = :roleId', { roleId });
    }

    qb.orderBy(
      `user.${sortBy || 'createdAt'}`,
      sortOrder || 'DESC',
    );

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  async findCustomers(query: PaginationDto) {
    const customerRole = await this.roleRepo.findOne({ where: { name: 'CUSTOMER' } });
    return this.findAll({ ...query, roleId: customerRole?.id });
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: { role: true, addresses: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, data: Partial<User>) {
    const user = await this.findOne(id);
    Object.assign(user, data);
    return this.userRepo.save(user);
  }

  async toggleActive(id: string) {
    const user = await this.findOne(id);
    user.isActive = !user.isActive;
    return this.userRepo.save(user);
  }

  // Address management
  async getAddresses(userId: string) {
    return this.addressRepo.find({
      where: { userId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  async addAddress(userId: string, data: Partial<UserAddress>) {
    await this.findOne(userId); // validate user exists
    if (data.isDefault) {
      await this.addressRepo.update({ userId }, { isDefault: false });
    }
    const address = this.addressRepo.create({ ...data, userId });
    return this.addressRepo.save(address);
  }

  async updateAddress(addressId: string, data: Partial<UserAddress>) {
    const address = await this.addressRepo.findOne({ where: { id: addressId } });
    if (!address) throw new NotFoundException('Address not found');
    if (data.isDefault) {
      await this.addressRepo.update({ userId: address.userId }, { isDefault: false });
    }
    Object.assign(address, data);
    return this.addressRepo.save(address);
  }

  async removeAddress(addressId: string) {
    const address = await this.addressRepo.findOne({ where: { id: addressId } });
    if (!address) throw new NotFoundException('Address not found');
    await this.addressRepo.remove(address);
    return { message: 'Address deleted successfully' };
  }

  async setDefaultAddress(userId: string, addressId: string) {
    await this.addressRepo.update({ userId }, { isDefault: false });
    await this.addressRepo.update(addressId, { isDefault: true });
    return { message: 'Default address updated' };
  }

  // Get profile (for logged-in customer)
  async getProfile(userId: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: { role: true, addresses: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(userId: string, data: Partial<User>) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    // Only allow updating safe fields
    if (data.name) user.name = data.name;
    if (data.email) user.email = data.email;
    if (data.avatarUrl !== undefined) user.avatarUrl = data.avatarUrl;
    return this.userRepo.save(user);
  }
}
