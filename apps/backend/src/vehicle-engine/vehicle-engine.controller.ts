import { Controller, Get, Post, Delete, Param, Body, Query, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { VehicleEngineService } from './vehicle-engine.service.js';
import { CreateVehicleEngineDto } from './dto/vehicle-engine.dto.js';

@UseInterceptors(ClassSerializerInterceptor)
@ApiTags('Vehicle Engines')
@Controller('vehicle-engines')
export class VehicleEngineController {
  constructor(private readonly service: VehicleEngineService) {}

    @Post()
  @ApiOperation({ summary: 'Link an engine to a vehicle model' })
  create(@Body() dto: CreateVehicleEngineDto) {
    return this.service.create({ pmvModelId: (dto as any).pmvModelId, engineId: (dto as any).engineId });
  }

    @Get('by-model/:pmvModelId')
  @ApiOperation({ summary: 'Find vehicle-engine links by model ID' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  byModel(
    @Param('pmvModelId') pmvModelId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findByModel(Number(pmvModelId), Number(page) || 1, Number(limit) || 20);
  }

    @Get('by-engine/:engineId')
  @ApiOperation({ summary: 'Find vehicle-engine links by engine ID' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  byEngine(
    @Param('engineId') engineId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findByEngine(Number(engineId), Number(page) || 1, Number(limit) || 20);
  }

    @Delete(':id')
  @ApiOperation({ summary: 'Delete a vehicle-engine link' })
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }
}
