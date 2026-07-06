import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { PaginationDto } from '../../common/dto';
import { Public, Roles } from '../../common/decorators';

@ApiTags('offers')
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'List all offers (admin)' })
  findAll(@Query() query: PaginationDto) {
    return this.offersService.findAll(query);
  }

  @Public()
  @Get('active')
  @ApiOperation({ summary: 'Get active offers (customer)' })
  findActive() {
    return this.offersService.findActiveOffers();
  }

  @Roles('ADMIN')
  @Get(':id')
  @ApiOperation({ summary: 'Get offer by ID' })
  findOne(@Param('id') id: string) {
    return this.offersService.findOne(id);
  }

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create offer' })
  create(@Body() body: Partial<any>) {
    return this.offersService.create(body);
  }

  @Roles('ADMIN')
  @Put(':id')
  @ApiOperation({ summary: 'Update offer' })
  update(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.offersService.update(id, body);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete offer' })
  remove(@Param('id') id: string) {
    return this.offersService.remove(id);
  }

  @Roles('ADMIN')
  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle offer active status' })
  toggle(@Param('id') id: string) {
    return this.offersService.toggleActive(id);
  }
}
