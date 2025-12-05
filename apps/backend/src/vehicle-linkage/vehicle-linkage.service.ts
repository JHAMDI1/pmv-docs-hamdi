import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleLinkageEntity } from './entities/vehicle-linkage.entity.js';

@Injectable()
export class VehicleLinkageService {
  constructor(
    @InjectRepository(VehicleLinkageEntity)
    private readonly repo: Repository<VehicleLinkageEntity>,
  ) {}

  async findByArticle(articleId: number, page = 1, limit = 20, isActive?: boolean) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = Math.max(0, (Number(page) || 1) - 1) * take;

    const qb = this.repo.createQueryBuilder('vl');
    qb.where('vl.articleId = :articleId', { articleId });
    if (typeof isActive === 'boolean') qb.andWhere('vl.isActive = :isActive', { isActive });
    qb.orderBy('vl.id', 'ASC').skip(skip).take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: Number(page) || 1, limit: take };
  }

  async findByModel(vehicleModelId: number, page = 1, limit = 20, isActive?: boolean) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = Math.max(0, (Number(page) || 1) - 1) * take;

    const qb = this.repo.createQueryBuilder('vl');
    qb.where('vl.vehicleModelId = :vehicleModelId', { vehicleModelId });
    if (typeof isActive === 'boolean') qb.andWhere('vl.isActive = :isActive', { isActive });
    qb.orderBy('vl.id', 'ASC').skip(skip).take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: Number(page) || 1, limit: take };
  }
}
