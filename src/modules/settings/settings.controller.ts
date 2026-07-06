import { Controller, Get, Put, Param, Body, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { Public, Roles } from '../../common/decorators';

@ApiTags('settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all site settings' })
  getAll() {
    return this.settingsService.getAll();
  }

  @Public()
  @Get(':key')
  @ApiOperation({ summary: 'Get setting by key' })
  get(@Param('key') key: string) {
    return this.settingsService.get(key);
  }

  @Roles('ADMIN')
  @Put(':key')
  @ApiOperation({ summary: 'Update a setting' })
  set(
    @Param('key') key: string,
    @Body() body: { value: unknown },
    @Request() req: any,
  ) {
    return this.settingsService.set(key, body.value, req.user?.sub);
  }

  @Roles('ADMIN')
  @Put()
  @ApiOperation({ summary: 'Bulk update settings' })
  bulkUpdate(@Body() body: Record<string, unknown>, @Request() req: any) {
    return this.settingsService.bulkUpdate(body, req.user?.sub);
  }
}
