import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ManufacturerService } from './manufacturer.service.js';

@ApiTags('Manufacturers')
@Controller('manufacturer')
export class ManufacturerController {
  constructor(private readonly manufacturerService: ManufacturerService) { }

  @Get()
  @ApiOperation({ summary: 'Find all manufacturers' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.manufacturerService.findAll(page, limit);
  }

  @Get('update-counts')
  @ApiOperation({ summary: 'Force update modelsCount for all manufacturers' })
  async updateCounts() {
    return this.manufacturerService.forceUpdateModelsCount();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find one manufacturer' })
  findOne(@Param('id') id: string) {
    return this.manufacturerService.findOne(+id);
  }
}