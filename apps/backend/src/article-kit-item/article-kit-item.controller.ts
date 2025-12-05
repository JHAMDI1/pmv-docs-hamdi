import { Controller, Get, Post, Delete, Param, Body, Query, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { ArticleKitItemService } from './article-kit-item.service.js';
import { CreateArticleKitItemDto } from './dto/article-kit-item.dto.js';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('article-kit-items')
export class ArticleKitItemController {
  constructor(private readonly service: ArticleKitItemService) {}

  @Post()
  create(@Body() dto: CreateArticleKitItemDto) {
    const anyDto = dto as any;
    return this.service.create({
      parentArticleId: Number(anyDto.parentArticleId),
      childArticleId: Number(anyDto.childArticleId),
      quantity: anyDto.quantity ?? null,
      sequence: anyDto.sequence ?? null,
    });
  }

  @Get('by-parent/:parentArticleId')
  byParent(
    @Param('parentArticleId') parentArticleId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findByParent(Number(parentArticleId), Number(page) || 1, Number(limit) || 20);
  }

  @Get('by-child/:childArticleId')
  byChild(
    @Param('childArticleId') childArticleId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findByChild(Number(childArticleId), Number(page) || 1, Number(limit) || 20);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }
}
