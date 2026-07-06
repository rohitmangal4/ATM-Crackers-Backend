import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { Order, OrderItem, Product, InventoryTransaction, Coupon } from '../../database/entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product, InventoryTransaction, Coupon]),
  ],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
