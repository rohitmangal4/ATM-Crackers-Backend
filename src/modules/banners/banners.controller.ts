import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BannersService } from './banners.service';
import { PaginationDto } from '../../common/dto';
import { Public, Roles } from '../../common/decorators';

@ApiTags('banners')
@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'List all banners (admin)' })
  findAll(@Query() query: PaginationDto) {
    return this.bannersService.findAll(query);
  }

  @Public()
  @Get('placement/:placement')
  @ApiOperation({ summary: 'Get banners by placement (customer)' })
  findByPlacement(@Param('placement') placement: string) {
    return this.bannersService.findByPlacement(placement);
  }

  @Roles('ADMIN')
  @Get(':id')
  @ApiOperation({ summary: 'Get banner by ID' })
  findOne(@Param('id') id: string) {
    return this.bannersService.findOne(id);
  }

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create banner' })
  create(@Body() body: Partial<any>) {
    return this.bannersService.create(body);
  }

  @Roles('ADMIN')
  @Put(':id')
  @ApiOperation({ summary: 'Update banner' })
  update(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.bannersService.update(id, body);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete banner' })
  remove(@Param('id') id: string) {
    return this.bannersService.remove(id);
  }

  @Roles('ADMIN')
  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle banner active status' })
  toggle(@Param('id') id: string) {
    return this.bannersService.toggleActive(id);
  }

  @Roles('ADMIN')
  @Patch('reorder')
  @ApiOperation({ summary: 'Reorder banners' })
  reorder(@Body() body: { ids: string[] }) {
    return this.bannersService.reorder(body.ids);
  }
}
