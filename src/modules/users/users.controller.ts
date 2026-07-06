import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Param,
  Body,
  Query,
  Patch,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { PaginationDto } from '../../common/dto';
import { Roles } from '../../common/decorators';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // =================== ADMIN ENDPOINTS ===================

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'List all users (admin)' })
  findAll(@Query() query: PaginationDto) {
    return this.usersService.findAll(query);
  }

  @Roles('ADMIN', 'STAFF')
  @Get('customers')
  @ApiOperation({ summary: 'List customers (admin/staff)' })
  findCustomers(@Query() query: PaginationDto) {
    return this.usersService.findCustomers(query);
  }

  @Roles('ADMIN')
  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID (admin)' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Roles('ADMIN')
  @Put(':id')
  @ApiOperation({ summary: 'Update user (admin)' })
  update(@Param('id') id: string, @Body() body: Partial<any>) {
    return this.usersService.update(id, body);
  }

  @Roles('ADMIN')
  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle user active status (admin)' })
  toggleActive(@Param('id') id: string) {
    return this.usersService.toggleActive(id);
  }

  // =================== CUSTOMER PROFILE ENDPOINTS ===================

  @Get('me/profile')
  @ApiOperation({ summary: 'Get my profile (customer)' })
  getProfile(@Request() req: any) {
    return this.usersService.getProfile(req.user.sub);
  }

  @Put('me/profile')
  @ApiOperation({ summary: 'Update my profile (customer)' })
  updateProfile(@Request() req: any, @Body() body: Partial<any>) {
    return this.usersService.updateProfile(req.user.sub, body);
  }

  // =================== ADDRESS ENDPOINTS ===================

  @Get('me/addresses')
  @ApiOperation({ summary: 'Get my addresses' })
  getAddresses(@Request() req: any) {
    return this.usersService.getAddresses(req.user.sub);
  }

  @Post('me/addresses')
  @ApiOperation({ summary: 'Add address' })
  addAddress(@Request() req: any, @Body() body: Partial<any>) {
    return this.usersService.addAddress(req.user.sub, body);
  }

  @Put('me/addresses/:addressId')
  @ApiOperation({ summary: 'Update address' })
  updateAddress(@Param('addressId') addressId: string, @Body() body: Partial<any>) {
    return this.usersService.updateAddress(addressId, body);
  }

  @Delete('me/addresses/:addressId')
  @ApiOperation({ summary: 'Delete address' })
  removeAddress(@Param('addressId') addressId: string) {
    return this.usersService.removeAddress(addressId);
  }

  @Patch('me/addresses/:addressId/default')
  @ApiOperation({ summary: 'Set default address' })
  setDefault(@Request() req: any, @Param('addressId') addressId: string) {
    return this.usersService.setDefaultAddress(req.user.sub, addressId);
  }
}
