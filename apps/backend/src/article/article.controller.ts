import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query,
  UseInterceptors, ClassSerializerInterceptor
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ArticleService } from './article.service.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';

@UseInterceptors(ClassSerializerInterceptor)   // ← الحل السحري
@ApiTags('Articles')
@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new article' })
  @ApiResponse({ status: 201, description: 'The article has been successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  create(@Body() createArticleDto: CreateArticleDto) {
    return this.articleService.create(createArticleDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get a list of articles' })
  @ApiResponse({ status: 200, description: 'List of articles.' })
  findAll() {
    return this.articleService.findAll();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an article' })
  @ApiParam({ name: 'id', description: 'The ID of the article to update' })
  @ApiResponse({ status: 200, description: 'The article has been successfully updated.' })
  @ApiResponse({ status: 404, description: 'Article not found.' })
  update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto) {
    return this.articleService.update(+id, updateArticleDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an article' })
  @ApiParam({ name: 'id', description: 'The ID of the article to delete' })
  @ApiResponse({ status: 200, description: 'The article has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Article not found.' })
  remove(@Param('id') id: string) {
    return this.articleService.remove(+id);
  }

  @Get('by-supplier-code/:supplierId/:code')
  @ApiOperation({ summary: 'Find an article by supplier and code' })
  @ApiParam({ name: 'supplierId', description: 'ID of the supplier' })
  @ApiParam({ name: 'code', description: 'Code of the article' })
  @ApiResponse({ status: 200, description: 'The article.' })
  @ApiResponse({ status: 404, description: 'Article not found.' })
  findBySupplierAndCode(
    @Param('supplierId') supplierId: string,
    @Param('code') code: string,
  ) {
    return this.articleService.findBySupplierAndCode(Number(supplierId), code);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search for articles by code' })
  @ApiQuery({ name: 'code', description: 'The article code to search for' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of items per page' })
  @ApiResponse({ status: 200, description: 'A paginated list of articles.' })
  searchByCode(
    @Query('code') code: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.articleService.searchByCode(code ?? '', Number(page) || 1, Number(limit) || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single article by ID' })
  @ApiParam({ name: 'id', description: 'The ID of the article' })
  @ApiResponse({ status: 200, description: 'The article.' })
  @ApiResponse({ status: 404, description: 'Article not found.' })
  findOne(@Param('id') id: string) {
    return this.articleService.findOne(+id);
  }

  @Get(':id/vehicles')
  @ApiOperation({ summary: 'Get compatible vehicles for an article' })
  @ApiParam({ name: 'id', description: 'The ID of the article' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  @ApiResponse({ status: 200, description: 'List of compatible vehicles.' })
  getCompatibleVehicles(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.articleService.getCompatibleVehicles(+id, Number(page) || 1, Number(limit) || 20);
  }
}
