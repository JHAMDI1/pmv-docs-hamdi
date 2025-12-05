import { Controller, Get, Post, Delete, Param, Body, Query, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { ArticleMediaService } from './article-media.service.js';
import { CreateArticleMediaDto } from './dto/article-media.dto.js';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('article-media')
export class ArticleMediaController {
  constructor(private readonly service: ArticleMediaService) {}

  @Post()
  create(@Body() dto: CreateArticleMediaDto) {
    const anyDto = dto as any;
    return this.service.create({
      articleId: Number(anyDto.articleId),
      fileId: String(anyDto.fileId),
      docType: anyDto.docType ?? null,
      description: anyDto.description ?? null,
      showImmediately: typeof anyDto.showImmediately === 'boolean' ? anyDto.showImmediately : false,
    });
  }

  @Get('by-article/:articleId')
  byArticle(
    @Param('articleId') articleId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findByArticle(Number(articleId), Number(page) || 1, Number(limit) || 20);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }
}
