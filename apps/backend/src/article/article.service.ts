import { Injectable } from '@nestjs/common';
import { ArticleSerializer } from './serializers/article.serializer.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { ArticleEntity } from './entities/article.entity.js';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly repo: Repository<ArticleEntity>,
  ) { }

  create(createArticleDto: CreateArticleDto) {
    const entity = this.repo.create({
      name: createArticleDto.name,
      code: createArticleDto.code,
      specifications: (createArticleDto.specifications ?? {}) as any,
    });
    return this.repo.save(entity).then((saved) => new ArticleSerializer(saved));
  }

  findAll() {
    return this.repo
      .find({
        relations: ['supplier', 'articleCategory'],
        take: 100,
        order: { id: 'ASC' },
      })
      .then((rows) => rows.map((e) => new ArticleSerializer(e)));
  }

  async findOne(id: number) {
    const entity = await this.repo.findOne({
      where: { id },
      relations: ['supplier', 'articleCategory'],
    });
    return entity ? new ArticleSerializer(entity) : null;
  }

  update(id: number, updateArticleDto: UpdateArticleDto) {
    return this.repo
      .update(
        { id },
        {
          ...(updateArticleDto.name !== undefined ? { name: updateArticleDto.name } : {}),
          ...(updateArticleDto.code !== undefined ? { code: updateArticleDto.code } : {}),
          ...(updateArticleDto.specifications !== undefined
            ? { specifications: updateArticleDto.specifications as any }
            : {}),
        },
      )
      .then(() => this.findOne(id));
  }

  remove(id: number) {
    return this.repo.softDelete({ id });
  }

  async findBySupplierAndCode(supplierId: number, code: string) {
    const entity = await this.repo.findOne({
      where: { supplierId, code },
      relations: ['supplier', 'articleCategory'],
    });
    return entity ? new ArticleSerializer(entity) : null;
  }

  async searchByCode(term: string, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = Math.max(0, (Number(page) || 1) - 1) * take;

    const [entities, total] = await this.repo.findAndCount({
      where: { code: term },
      relations: ['supplier', 'articleCategory'],
      order: { id: 'ASC' },
      skip,
      take,
    });

    const items = entities.map((e) => new ArticleSerializer(e));
    return { items, total, page: Number(page) || 1, limit: take };
  }

  async getCompatibleVehicles(articleId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = Math.max(0, Number(page) - 1) * take;

    const query = this.repo.manager
      .createQueryBuilder()
      .select([
        'vl.id as linkage_id',
        'vl.validFromYear as valid_from_year',
        'vl.validToYear as valid_to_year',
        'model.id as model_id',
        'model.name as model_name',
        'manufacturer.id as manufacturer_id',
        'manufacturer.name as manufacturer_name',
      ])
      .from('vehicle_linkage', 'vl')
      .innerJoin('pmv_model', 'model', 'model.id = vl.vehicleModelId')
      .innerJoin('manufacturer', 'manufacturer', 'manufacturer.id = model.manufacturerId')
      .where('vl.articleId = :articleId', { articleId })
      .andWhere('vl.deleted_at IS NULL')
      .orderBy('manufacturer.name', 'ASC')
      .addOrderBy('model.name', 'ASC')
      .limit(take)
      .offset(skip);

    const vehicles = await query.getRawMany();

    const countQuery = this.repo.manager
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from('vehicle_linkage', 'vl')
      .where('vl.articleId = :articleId', { articleId })
      .andWhere('vl.deleted_at IS NULL');

    const countResult = await countQuery.getRawOne();
    const total = parseInt(countResult?.total || '0');

    return {
      items: vehicles,
      total,
      page: Number(page),
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }
}
