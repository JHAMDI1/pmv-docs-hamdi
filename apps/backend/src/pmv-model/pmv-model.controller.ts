import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Query } from '@nestjs/common';
import { PmvModelService } from './pmv-model.service.js';
import { CreatePmvModelDto } from './dto/create-pmv-model.dto.js';
import { UpdatePmvModelDto } from './dto/update-pmv-model.dto.js';

@ApiTags('Vehicle Models')
@Controller('model')
export class PmvModelController {
  constructor(private readonly modelService: PmvModelService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new vehicle model' })
  create(@Body() createModelDto: CreatePmvModelDto) {
    return this.modelService.create(createModelDto);
  }

  @Get()
  @ApiOperation({ summary: 'Find all vehicle models' })
  @ApiQuery({ name: 'manufacturerId', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('manufacturerId') manufacturerId?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    return this.modelService.findAll(manufacturerId, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find a vehicle model by ID' })
  findOne(@Param('id') id: string) {
    return this.modelService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a vehicle model' })
  update(@Param('id') id: string, @Body() updateModelDto: UpdatePmvModelDto) {
    return this.modelService.update(+id, updateModelDto);
  }

  @Get(':id/articles')
  @ApiOperation({ summary: 'Get compatible articles for a model' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  getCompatibleArticles(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.modelService.getCompatibleArticles(+id, Number(page) || 1, Number(limit) || 20);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a vehicle model' })
  remove(@Param('id') id: string) {
    return this.modelService.remove(+id);
  }
}
