import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { EngineService } from './engine.service.js';
import { CreateEngineDto, UpdateEngineDto } from './dto/engine.dto.js';

@UseInterceptors(ClassSerializerInterceptor)
@ApiTags('Engines')
@Controller('engine')
export class EngineController {
  constructor(private readonly service: EngineService) {}

    @Post()
  @ApiOperation({ summary: 'Create a new engine' })
  create(@Body() dto: CreateEngineDto) {
    return this.service.create(dto);
  }

    @Get()
  @ApiOperation({ summary: 'Find all engines' })
  @ApiQuery({ name: 'q', required: false, description: 'Search query' })
  @ApiQuery({ name: 'manufacturerId', required: false, description: 'Filter by manufacturer ID' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @Query('q') q?: string,
    @Query('manufacturerId') manufacturerId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAll({
      q: q ?? undefined,
      manufacturerId: manufacturerId ? Number(manufacturerId) : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

    @Get(':id')
  @ApiOperation({ summary: 'Find an engine by ID' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

    @Patch(':id')
  @ApiOperation({ summary: 'Update an engine' })
  update(@Param('id') id: string, @Body() dto: UpdateEngineDto) {
    return this.service.update(Number(id), dto);
  }

    @Delete(':id')
  @ApiOperation({ summary: 'Delete an engine' })
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }
}
