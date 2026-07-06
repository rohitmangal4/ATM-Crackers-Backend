import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  Patch,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { PaginationDto } from '../../common/dto';
import { Public, Roles } from '../../common/decorators';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // =================== ADMIN ENDPOINTS ===================

  @Roles('ADMIN', 'STAFF')
  @Get()
  @ApiOperation({ summary: 'List all orders (admin)' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'channel', required: false })
  findAll(@Query() query: PaginationDto & { status?: string; channel?: string }) {
    return this.ordersService.findAll(query);
  }

  @Roles('ADMIN', 'STAFF')
  @Get('stats')
  @ApiOperation({ summary: 'Get order statistics' })
  getStats() {
    return this.ordersService.getOrderStats();
  }

  @Roles('ADMIN', 'STAFF')
  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID (admin)' })
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.ordersService.updateStatus(id, body.status);
  }

  // =================== CUSTOMER ENDPOINTS ===================

  @Get('my/orders')
  @ApiOperation({ summary: 'Get my orders (customer)' })
  findMyOrders(@Request() req: any, @Query() query: PaginationDto) {
    return this.ordersService.findMyOrders(req.user.sub, query);
  }

  @Public()
  @Get('track/:orderNumber')
  @ApiOperation({ summary: 'Track order by number' })
  trackOrder(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.findByOrderNumber(orderNumber);
  }

  @Post('checkout')
  @ApiOperation({ summary: 'Create online order (checkout)' })
  checkout(
    @Request() req: any,
    @Body()
    body: {
      shippingAddress: Record<string, unknown>;
      couponCode?: string;
      notes?: string;
    },
  ) {
    return this.ordersService.createOnlineOrder(req.user.sub, body);
  }

  // =================== CART ENDPOINTS ===================

  @Get('cart/me')
  @ApiOperation({ summary: 'Get my cart' })
  getCart(@Request() req: any) {
    return this.ordersService.getCart(req.user.sub);
  }

  @Post('cart/add')
  @ApiOperation({ summary: 'Add to cart' })
  addToCart(
    @Request() req: any,
    @Body() body: { productId: string; quantity?: number },
  ) {
    return this.ordersService.addToCart(req.user.sub, body.productId, body.quantity);
  }

  @Put('cart/update')
  @ApiOperation({ summary: 'Update cart item quantity' })
  updateCartItem(
    @Request() req: any,
    @Body() body: { productId: string; quantity: number },
  ) {
    return this.ordersService.updateCartItem(req.user.sub, body.productId, body.quantity);
  }

  @Delete('cart/remove/:productId')
  @ApiOperation({ summary: 'Remove from cart' })
  removeFromCart(@Request() req: any, @Param('productId') productId: string) {
    return this.ordersService.removeFromCart(req.user.sub, productId);
  }

  @Delete('cart/clear')
  @ApiOperation({ summary: 'Clear cart' })
  clearCart(@Request() req: any) {
    return this.ordersService.clearCart(req.user.sub);
  }
}
