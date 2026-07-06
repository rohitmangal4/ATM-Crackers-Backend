import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { PaginationDto } from '../../common/dto';
import { Public, Roles } from '../../common/decorators';

@ApiTags('coupons')
@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'List all coupons (admin)' })
  findAll(@Query() query: PaginationDto) {
    return this.couponsService.findAll(query);
  }

  @Roles('ADMIN')
  @Get(':id')
  @ApiOperation({ summary: 'Get coupon by ID' })
  findOne(@Param('id') id: string) {
    return this.couponsService.findOne(id);
  }

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create coupon' })
  create(@Body() body: Partial<any>) {
    return this.couponsService.create(body);
  }

  @Roles('ADMIN')
  @Put(':id')
  @ApiOperation({ summary: 'Update coupon' })
  update(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.couponsService.update(id, body);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete coupon' })
  remove(@Param('id') id: string) {
    return this.couponsService.remove(id);
  }

  @Roles('ADMIN')
  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle coupon active status' })
  toggle(@Param('id') id: string) {
    return this.couponsService.toggleActive(id);
  }

  @Public()
  @Post('validate')
  @ApiOperation({ summary: 'Validate coupon code' })
  validate(@Body() body: { code: string; subtotal: number }) {
    return this.couponsService.validateCoupon(body.code, body.subtotal);
  }
}
