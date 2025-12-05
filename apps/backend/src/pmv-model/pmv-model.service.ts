import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PmvModelEntity } from './entities/pmv-model.entity.js';
import { CreatePmvModelDto } from './dto/create-pmv-model.dto.js';
import { UpdatePmvModelDto } from './dto/update-pmv-model.dto.js';

@Injectable()
export class PmvModelService {
  constructor(
    @InjectRepository(PmvModelEntity)
    private readonly repo: Repository<PmvModelEntity>,
  ) { }

  create(dto: CreatePmvModelDto) {
    const entity = this.repo.create({
      id: dto.id,
      name: dto.name,
      startYear: dto.startYear,
      endYear: dto.endYear,
      manufacturer: { id: dto.manufacturerId } as any,
      pmvCategory: dto.pmvCategoryId ? { id: dto.pmvCategoryId } as any : undefined,
    });
    return this.repo.save(entity);
  }

  async findAll(manufacturerId?: number, page?: number, limit?: number) {
    const where = manufacturerId ? { manufacturer: { id: manufacturerId } } : {};

    // If no pagination params, return simple array (backward compatible)
    if (page === undefined && limit === undefined) {
      return this.repo.find({
        where: where as any,
        order: { name: 'ASC' },
      });
    }

    // With pagination
    const take = Math.max(1, Math.min(100, Number(limit) || 50));
    const currentPage = Math.max(1, Number(page) || 1);
    const skip = (currentPage - 1) * take;

    const [items, total] = await this.repo.findAndCount({
      where: where as any,
      order: { name: 'ASC' },
      take,
      skip,
    });

    return {
      items,
      total,
      page: currentPage,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  async update(id: number, dto: UpdatePmvModelDto) {
    const patch: Partial<PmvModelEntity> = {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.startYear !== undefined ? { startYear: dto.startYear } : {}),
      ...(dto.endYear !== undefined ? { endYear: dto.endYear } : {}),
      ...(dto.manufacturerId !== undefined ? { manufacturer: { id: dto.manufacturerId } as any } : {}),
      ...(dto.pmvCategoryId !== undefined ? { pmvCategory: { id: dto.pmvCategoryId } as any } : {}),
    };
    await this.repo.update(id, patch as any);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.repo.delete(id);
    return { deleted: true };
  }

  async getCompatibleArticles(modelId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = Math.max(0, Number(page) - 1) * take;

    const query = this.repo.manager
      .createQueryBuilder()
      .select([
        'vl.id as linkage_id',
        'article.id as article_id',
        'article.code as article_code',
        'article.name as article_name',
        'supplier.id as supplier_id',
        'supplier.name as supplier_name',
        'category.id as category_id',
        'category.name as category_name',
      ])
      .from('vehicle_linkage', 'vl')
      .innerJoin('article', 'article', 'article.id = vl.articleId')
      .leftJoin('supplier', 'supplier', 'supplier.id = article.supplierId')
      .leftJoin('article_category', 'category', 'category.id = article.articleCategoryId')
      .where('vl.vehicleModelId = :modelId', { modelId })
      .andWhere('vl.deleted_at IS NULL')
      .andWhere('article.deleted_at IS NULL')
      .orderBy('supplier.name', 'ASC')
      .addOrderBy('article.code', 'ASC')
      .limit(take)
      .offset(skip);

    const articles = await query.getRawMany();

    const countQuery = this.repo.manager
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from('vehicle_linkage', 'vl')
      .innerJoin('article', 'article', 'article.id = vl.articleId')
      .where('vl.vehicleModelId = :modelId', { modelId })
      .andWhere('vl.deleted_at IS NULL')
      .andWhere('article.deleted_at IS NULL');

    const countResult = await countQuery.getRawOne();
    const total = parseInt(countResult?.total || '0');

    return {
      items: articles,
      total,
      page: Number(page),
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }
}
