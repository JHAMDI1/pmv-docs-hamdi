import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleMediaEntity } from './entities/article-media.entity.js';
import { ArticleMediaService } from './article-media.service.js';
import { ArticleMediaController } from './article-media.controller.js';
import { ArticleEntity } from '../article/entities/article.entity.js';
import { FileEntity } from '../files/entities/file.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ArticleMediaEntity, ArticleEntity, FileEntity])],
  controllers: [ArticleMediaController],
  providers: [ArticleMediaService],
})
export class ArticleMediaModule {}
