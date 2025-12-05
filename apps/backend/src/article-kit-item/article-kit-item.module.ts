import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleKitItemEntity } from './entities/article-kit-item.entity.js';
import { ArticleKitItemService } from './article-kit-item.service.js';
import { ArticleKitItemController } from './article-kit-item.controller.js';
import { ArticleEntity } from '../article/entities/article.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ArticleKitItemEntity, ArticleEntity])],
  controllers: [ArticleKitItemController],
  providers: [ArticleKitItemService],
})
export class ArticleKitItemModule {}
