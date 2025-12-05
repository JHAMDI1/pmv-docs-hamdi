import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ArticleCategoryService } from './article-category.service.js';

@ApiTags('Article Categories')
@Controller('article-category')
export class ArticleCategoryController {
  constructor(private readonly articleCategoryService: ArticleCategoryService) { }

  @Get()
  @ApiOperation({ summary: 'Find all article categories' })
  findAll() {
    return this.articleCategoryService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find one article category' })
  findOne(@Param('id') id: string) {
    return this.articleCategoryService.findOne(+id);
  }
}
