import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PmvCategoryService } from './pmv-category.service.js';

@ApiTags('PMV Categories')
@Controller('pmv-category')
export class PmvCategoryController {
  constructor(private readonly pmvCategoryService: PmvCategoryService) { }

  @Get()
  @ApiOperation({ summary: 'Find all PMV categories' })
  findAll() {
    return this.pmvCategoryService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find one PMV category' })
  findOne(@Param('id') id: string) {
    return this.pmvCategoryService.findOne(+id);
  }
}
