import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  Role, User, UserAddress, OtpVerification,
  Category, Product, ProductImage,
  Order, OrderItem, Cart, CartItem,
  InventoryTransaction,
  Offer, Coupon, Banner,
  Notification, AuditLog, SiteSetting,
} from './entities';

const entities = [
  Role, User, UserAddress, OtpVerification,
  Category, Product, ProductImage,
  Order, OrderItem, Cart, CartItem,
  InventoryTransaction,
  Offer, Coupon, Banner,
  Notification, AuditLog, SiteSetting,
];

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities,
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        logging: configService.get<string>('NODE_ENV') === 'development',
        ssl: configService.get<string>('NODE_ENV') === 'production'
          ? { rejectUnauthorized: false }
          : false,
      }),
    }),
    TypeOrmModule.forFeature(entities),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
