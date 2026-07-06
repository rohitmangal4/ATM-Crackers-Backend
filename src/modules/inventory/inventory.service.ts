import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { InventoryTransaction, Product } from '../../database/entities';
import { PaginationDto, buildPaginatedResponse } from '../../common/dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(InventoryTransaction)
    private readonly inventoryRepo: Repository<InventoryTransaction>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Get all products with current stock levels (inventory dashboard)
   */
  async getStockOverview(query: PaginationDto & { lowStockOnly?: boolean }) {
    const { page, limit, search, sortBy, sortOrder, lowStockOnly } = query;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.is_active = true');

    if (search) {
      qb.andWhere(
        '(product.name ILIKE :search OR product.sku ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (lowStockOnly) {
      qb.andWhere('product.stock_quantity <= product.low_stock_threshold');
    }

    qb.orderBy(`product.${sortBy || 'stockQuantity'}`, sortOrder || 'ASC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return buildPaginatedResponse(data, total, page, limit);
  }

  /**
   * Get transaction history for a product
   */
  async getProductHistory(productId: string, query: PaginationDto) {
    const { page, limit, sortOrder } = query;

    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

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
      ...buildPaginatedResponse(data, total, page, limit),
    };
  }

  /**
   * Manual stock adjustment (IN or ADJUSTMENT)
   */
  async adjustStock(data: {
    productId: string;
    type: 'IN' | 'ADJUSTMENT';
    quantity: number;
    notes?: string;
    createdBy?: string;
  }) {
    const product = await this.productRepo.findOne({
      where: { id: data.productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    if (data.type === 'ADJUSTMENT' && data.quantity < 0) {
      if (product.stockQuantity + data.quantity < 0) {
        throw new BadRequestException('Stock cannot go below zero');
      }
    }

    return this.dataSource.transaction(async (manager) => {
      // Update stock
      if (data.type === 'IN') {
        await manager.increment(Product, { id: data.productId }, 'stockQuantity', data.quantity);
      } else {
        // ADJUSTMENT can be positive or negative
        product.stockQuantity += data.quantity;
        await manager.save(product);
      }

      // Create transaction record
      const tx = manager.create(InventoryTransaction, {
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

  /**
   * Get low stock alerts count
   */
  async getLowStockCount() {
    const count = await this.productRepo
      .createQueryBuilder('product')
      .where('product.stock_quantity <= product.low_stock_threshold')
      .andWhere('product.is_active = true')
      .getCount();

    return { lowStockCount: count };
  }
}
