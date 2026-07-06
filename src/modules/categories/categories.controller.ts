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
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { PaginationDto } from '../../common/dto';
import { Public, Roles } from '../../common/decorators';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all categories (paginated, admin)' })
  findAll(@Query() query: PaginationDto) {
    return this.categoriesService.findAll(query);
  }

  @Public()
  @Get('active')
  @ApiOperation({ summary: 'List active categories with product counts (customer)' })
  findAllActive() {
    return this.categoriesService.findAllActive();
  }

  @Public()
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get category by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.categoriesService.findOneBySlug(slug);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get category by ID' })
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Post()
  @ApiOperation({ summary: 'Create category' })
  create(@Body() body: Partial<any>) {
    return this.categoriesService.create(body);
  }

  @Roles('ADMIN', 'STAFF')
  @Put(':id')
  @ApiOperation({ summary: 'Update category' })
  update(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.categoriesService.update(id, body);
  }

  @Roles('ADMIN', 'STAFF')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete category' })
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle category active status' })
  toggleActive(@Param('id') id: string) {
    return this.categoriesService.toggleActive(id);
  }

  @Roles('ADMIN', 'STAFF')
  @Patch('reorder')
  @ApiOperation({ summary: 'Reorder categories' })
  reorder(@Body() body: { ids: string[] }) {
    return this.categoriesService.reorder(body.ids);
  }
}
