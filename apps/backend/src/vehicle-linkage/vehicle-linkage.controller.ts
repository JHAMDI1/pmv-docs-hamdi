import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { VehicleLinkageService } from './vehicle-linkage.service.js';

@ApiTags('Vehicle Linkages')
@Controller('vehicle-linkages')
export class VehicleLinkageController {
  constructor(private readonly service: VehicleLinkageService) {}

    @Get('by-article/:articleId')
  @ApiOperation({ summary: 'Find vehicle linkages by article ID' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'active', required: false, type: Boolean })
  async byArticle(
    @Param('articleId') articleId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('active') active?: string,
  ) {
    const isActive = typeof active === 'string' ? active === 'true' : undefined;
    return this.service.findByArticle(Number(articleId), Number(page) || 1, Number(limit) || 20, isActive);
  }

    @Get('by-model/:vehicleModelId')
  @ApiOperation({ summary: 'Find vehicle linkages by model ID' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'active', required: false, type: Boolean })
  async byModel(
    @Param('vehicleModelId') vehicleModelId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('active') active?: string,
  ) {
    const isActive = typeof active === 'string' ? active === 'true' : undefined;
    return this.service.findByModel(Number(vehicleModelId), Number(page) || 1, Number(limit) || 20, isActive);
  }
}
