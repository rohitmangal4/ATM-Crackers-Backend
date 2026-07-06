import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import type { POSSaleDto } from './billing.service';
import { Roles } from '../../common/decorators';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Roles('ADMIN', 'STAFF')
  @Post('complete-sale')
  @ApiOperation({ summary: 'Complete a POS sale' })
  completeSale(@Request() req: any, @Body() body: any) {
    return this.billingService.completeSale({
      ...(body as POSSaleDto),
      createdBy: req.user?.sub,
    });
  }

  @Roles('ADMIN', 'STAFF')
  @Get('recent')
  @ApiOperation({ summary: 'Get recent POS sales' })
  getRecentSales(@Query('limit') limit?: number) {
    return this.billingService.getRecentSales(limit);
  }

  @Roles('ADMIN', 'STAFF')
  @Get(':id')
  @ApiOperation({ summary: 'Get POS sale by ID (for invoice)' })
  getSaleById(@Param('id') id: string) {
    return this.billingService.getSaleById(id);
  }
}
