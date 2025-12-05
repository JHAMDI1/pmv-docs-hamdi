import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleKitItemEntity } from './entities/article-kit-item.entity.js';
import { ArticleEntity } from '../article/entities/article.entity.js';

@Injectable()
export class ArticleKitItemService {
  constructor(
    @InjectRepository(ArticleKitItemEntity)
    private readonly repo: Repository<ArticleKitItemEntity>,
    @InjectRepository(ArticleEntity)
    private readonly articleRepo: Repository<ArticleEntity>,
  ) {}

  async create(input: { parentArticleId: number; childArticleId: number; quantity?: number | null; sequence?: number | null }) {
    const parent = await this.articleRepo.findOne({ where: { id: input.parentArticleId } });
    if (!parent) throw new NotFoundException('Parent article not found');
    const child = await this.articleRepo.findOne({ where: { id: input.childArticleId } });
    if (!child) throw new NotFoundException('Child article not found');

    const existing = await this.repo.findOne({
      where: { parentArticle: { id: parent.id }, childArticle: { id: child.id } } as any,
    });
    if (existing) {
      if (input.quantity !== undefined) existing.quantity = input.quantity;
      if (input.sequence !== undefined) existing.sequence = input.sequence;
      return await this.repo.save(existing);
    }

    const link = new ArticleKitItemEntity();
    link.parentArticle = parent;
    link.childArticle = child;
    link.quantity = input.quantity ?? null;
    link.sequence = input.sequence ?? null;
    return await this.repo.save(link);
  }

  async findByParent(parentArticleId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const p = Math.max(1, Number(page) || 1);
    const skip = (p - 1) * take;

    const qb = this.repo.createQueryBuilder('aki')
      .leftJoinAndSelect('aki.parentArticle', 'pa')
      .leftJoinAndSelect('aki.childArticle', 'ca')
      .where('pa.id = :pid', { pid: parentArticleId })
      .orderBy('aki.id', 'ASC')
      .skip(skip)
      .take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: p, limit: take };
  }

  async findByChild(childArticleId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const p = Math.max(1, Number(page) || 1);
    const skip = (p - 1) * take;

    const qb = this.repo.createQueryBuilder('aki')
      .leftJoinAndSelect('aki.parentArticle', 'pa')
      .leftJoinAndSelect('aki.childArticle', 'ca')
      .where('ca.id = :cid', { cid: childArticleId })
      .orderBy('aki.id', 'ASC')
      .skip(skip)
      .take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: p, limit: take };
  }

  async remove(id: number) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('ArticleKitItem not found');
    await this.repo.delete(id);
    return { id };
  }
}
