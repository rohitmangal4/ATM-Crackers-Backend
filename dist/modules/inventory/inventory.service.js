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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
const dto_1 = require("../../common/dto");
let InventoryService = class InventoryService {
    inventoryRepo;
    productRepo;
    dataSource;
    constructor(inventoryRepo, productRepo, dataSource) {
        this.inventoryRepo = inventoryRepo;
        this.productRepo = productRepo;
        this.dataSource = dataSource;
    }
    async getStockOverview(query) {
        const { page, limit, search, sortBy, sortOrder, lowStockOnly } = query;
        const qb = this.productRepo
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .where('product.is_active = true');
        if (search) {
            qb.andWhere('(product.name ILIKE :search OR product.sku ILIKE :search)', { search: `%${search}%` });
        }
        if (lowStockOnly) {
            qb.andWhere('product.stock_quantity <= product.low_stock_threshold');
        }
        qb.orderBy(`product.${sortBy || 'stockQuantity'}`, sortOrder || 'ASC');
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return (0, dto_1.buildPaginatedResponse)(data, total, page, limit);
    }
    async getProductHistory(productId, query) {
        const { page, limit, sortOrder } = query;
        const product = await this.productRepo.findOne({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const qb = this.inventoryRepo
            .createQueryBuilder('tx')
            .leftJoinAndSelect('tx.creator', 'creator')
            .where('tx.product_id = :productId', { productId })
            .orderBy('tx.created_at', sortOrder || 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total] = await qb.getManyAndCount();
        return {
            product,
            ...(0, dto_1.buildPaginatedResponse)(data, total, page, limit),
        };
    }
    async adjustStock(data) {
        const product = await this.productRepo.findOne({
            where: { id: data.productId },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        if (data.type === 'ADJUSTMENT' && data.quantity < 0) {
            if (product.stockQuantity + data.quantity < 0) {
                throw new common_1.BadRequestException('Stock cannot go below zero');
            }
        }
        return this.dataSource.transaction(async (manager) => {
            if (data.type === 'IN') {
                await manager.increment(entities_1.Product, { id: data.productId }, 'stockQuantity', data.quantity);
            }
            else {
                product.stockQuantity += data.quantity;
                await manager.save(product);
            }
            const tx = manager.create(entities_1.InventoryTransaction, {
                productId: data.productId,
                type: data.type,
                quantity: Math.abs(data.quantity),
                referenceType: 'MANUAL',
                notes: data.notes || `Manual ${data.type.toLowerCase()}`,
                createdBy: data.createdBy || null,
            });
            return manager.save(tx);
        });
    }
    async getLowStockCount() {
        const count = await this.productRepo
            .createQueryBuilder('product')
            .where('product.stock_quantity <= product.low_stock_threshold')
            .andWhere('product.is_active = true')
            .getCount();
        return { lowStockCount: count };
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.InventoryTransaction)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map