import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { PaginationDto } from '../../common/dto';
import { Roles } from '../../common/decorators';

@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Roles('ADMIN', 'STAFF')
  @Get()
  @ApiOperation({ summary: 'Stock overview with filters' })
  @ApiQuery({ name: 'lowStockOnly', required: false, type: Boolean })
  getStockOverview(@Query() query: PaginationDto & { lowStockOnly?: boolean }) {
    return this.inventoryService.getStockOverview(query);
  }

  @Roles('ADMIN', 'STAFF')
  @Get('low-stock-count')
  @ApiOperation({ summary: 'Get low stock alert count' })
  getLowStockCount() {
    return this.inventoryService.getLowStockCount();
  }

  @Roles('ADMIN', 'STAFF')
  @Get('product/:productId')
  @ApiOperation({ summary: 'Get inventory transaction history for a product' })
  getProductHistory(
    @Param('productId') productId: string,
    @Query() query: PaginationDto,
  ) {
    return this.inventoryService.getProductHistory(productId, query);
  }

  @Roles('ADMIN', 'STAFF')
  @Post('adjust')
  @ApiOperation({ summary: 'Manual stock adjustment (IN or ADJUSTMENT)' })
  adjustStock(
    @Request() req: any,
    @Body()
    body: {
      productId: string;
      type: 'IN' | 'ADJUSTMENT';
      quantity: number;
      notes?: string;
    },
  ) {
    return this.inventoryService.adjustStock({
      ...body,
      createdBy: req.user?.sub,
    });
  }
}
