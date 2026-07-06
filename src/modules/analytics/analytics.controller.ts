import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../../common/decorators';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Roles('ADMIN')
  @Get('dashboard')
  @ApiOperation({ summary: 'Dashboard summary metrics' })
  getDashboard() {
    return this.analyticsService.getDashboardMetrics();
  }

  @Roles('ADMIN')
  @Get('sales-trend')
  @ApiOperation({ summary: 'Sales trend over N days' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  getSalesTrend(@Query('days') days?: number) {
    return this.analyticsService.getSalesTrend(days);
  }

  @Roles('ADMIN')
  @Get('orders-by-status')
  @ApiOperation({ summary: 'Orders grouped by status' })
  getOrdersByStatus() {
    return this.analyticsService.getOrdersByStatus();
  }

  @Roles('ADMIN')
  @Get('channel-comparison')
  @ApiOperation({ summary: 'Online vs Offline revenue comparison' })
  getChannelComparison() {
    return this.analyticsService.getChannelComparison();
  }

  @Roles('ADMIN')
  @Get('top-products')
  @ApiOperation({ summary: 'Top selling products' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getTopProducts(@Query('limit') limit?: number) {
    return this.analyticsService.getTopProducts(limit);
  }

  @Roles('ADMIN')
  @Get('category-performance')
  @ApiOperation({ summary: 'Category-wise revenue breakdown' })
  getCategoryPerformance() {
    return this.analyticsService.getCategoryPerformance();
  }

  @Roles('ADMIN')
  @Get('recent-orders')
  @ApiOperation({ summary: 'Recent orders (dashboard)' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getRecentOrders(@Query('limit') limit?: number) {
    return this.analyticsService.getRecentOrders(limit);
  }
}
