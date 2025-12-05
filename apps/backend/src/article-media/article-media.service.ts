import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleMediaEntity } from './entities/article-media.entity.js';
import { ArticleEntity } from '../article/entities/article.entity.js';
import { FileEntity } from '../files/entities/file.entity.js';

@Injectable()
export class ArticleMediaService {
  constructor(
    @InjectRepository(ArticleMediaEntity)
    private readonly repo: Repository<ArticleMediaEntity>,
    @InjectRepository(ArticleEntity)
    private readonly articleRepo: Repository<ArticleEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepo: Repository<FileEntity>,
  ) {}

  async create(input: { articleId: number; fileId: string; docType?: string | null; description?: string | null; showImmediately?: boolean }) {
    const article = await this.articleRepo.findOne({ where: { id: input.articleId } });
    if (!article) throw new NotFoundException('Article not found');
    const file = await this.fileRepo.findOne({ where: { id: input.fileId } });
    if (!file) throw new NotFoundException('File not found');

    const am = new ArticleMediaEntity();
    am.article = article;
    am.file = file;
    am.docType = input.docType ?? null;
    am.description = input.description ?? null;
    am.showImmediately = input.showImmediately ?? false;
    return await this.repo.save(am);
  }

  async findByArticle(articleId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const p = Math.max(1, Number(page) || 1);
    const skip = (p - 1) * take;

    const qb = this.repo.createQueryBuilder('am')
      .leftJoinAndSelect('am.article', 'a')
      .leftJoinAndSelect('am.file', 'f')
      .where('a.id = :aid', { aid: articleId })
      .orderBy('am.id', 'ASC')
      .skip(skip)
      .take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: p, limit: take };
  }

  async remove(id: number) {
    const am = await this.repo.findOne({ where: { id } });
    if (!am) throw new NotFoundException('ArticleMedia not found');
    await this.repo.delete(id);
    return { id };
  }
}
