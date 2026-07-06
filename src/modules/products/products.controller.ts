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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import type { ProductFilterDto } from './products.service';
import { PaginationDto } from '../../common/dto';
import { Public, Roles } from '../../common/decorators';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List products with filters' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'isFeatured', required: false, type: Boolean })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  findAll(@Query() query: PaginationDto) {
    return this.productsService.findAll(query as ProductFilterDto);
  }

  @Public()
  @Get('featured')
  @ApiOperation({ summary: 'Get featured products' })
  findFeatured(@Query('limit') limit?: number) {
    return this.productsService.findFeatured(limit);
  }

  @Public()
  @Get('low-stock')
  @ApiOperation({ summary: 'Get low stock products (admin)' })
  findLowStock() {
    return this.productsService.findLowStock();
  }

  @Public()
  @Get('search')
  @ApiOperation({ summary: 'Quick search products (POS)' })
  quickSearch(@Query('q') term: string, @Query('limit') limit?: number) {
    return this.productsService.quickSearch(term, limit);
  }

  @Public()
  @Get('category/:slug')
  @ApiOperation({ summary: 'Get products by category slug' })
  findByCategory(@Param('slug') slug: string, @Query() query: PaginationDto) {
    return this.productsService.findByCategory(slug, query);
  }

  @Public()
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get product by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.productsService.findOneBySlug(slug);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  findOne(@Param('id') id: string) {
    return this.productsService.findOneWithDiscount(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Post()
  @ApiOperation({ summary: 'Create product' })
  create(@Body() body: Partial<any>) {
    return this.productsService.create(body);
  }

  @Roles('ADMIN', 'STAFF')
  @Put(':id')
  @ApiOperation({ summary: 'Update product' })
  update(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.productsService.update(id, body);
  }

  @Roles('ADMIN', 'STAFF')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete product' })
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle product active status' })
  toggleActive(@Param('id') id: string) {
    return this.productsService.toggleActive(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Patch(':id/toggle-featured')
  @ApiOperation({ summary: 'Toggle product featured status' })
  toggleFeatured(@Param('id') id: string) {
    return this.productsService.toggleFeatured(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Post(':id/images')
  @ApiOperation({ summary: 'Add image to product' })
  addImage(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.productsService.addImage(id, body);
  }

  @Roles('ADMIN', 'STAFF')
  @Delete('images/:imageId')
  @ApiOperation({ summary: 'Remove product image' })
  removeImage(@Param('imageId') imageId: string) {
    return this.productsService.removeImage(imageId);
  }

  @Roles('ADMIN', 'STAFF')
  @Patch(':id/images/:imageId/primary')
  @ApiOperation({ summary: 'Set primary image' })
  setPrimaryImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.productsService.setPrimaryImage(id, imageId);
  }
}
