import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleEngineEntity } from './entities/vehicle-engine.entity.js';
import { PmvModelEntity } from '../pmv-model/entities/pmv-model.entity.js';
import { EngineEntity } from '../engine/entities/engine.entity.js';

@Injectable()
export class VehicleEngineService {
  constructor(
    @InjectRepository(VehicleEngineEntity)
    private readonly repo: Repository<VehicleEngineEntity>,
    @InjectRepository(PmvModelEntity)
    private readonly modelRepo: Repository<PmvModelEntity>,
    @InjectRepository(EngineEntity)
    private readonly engineRepo: Repository<EngineEntity>,
  ) {}

  async create(input: { pmvModelId: number; engineId: number }) {
    const model = await this.modelRepo.findOne({ where: { id: input.pmvModelId } });
    if (!model) throw new NotFoundException('PmvModel not found');
    const engine = await this.engineRepo.findOne({ where: { id: input.engineId } });
    if (!engine) throw new NotFoundException('Engine not found');

    const existing = await this.repo.findOne({ where: { pmvModel: { id: model.id }, engine: { id: engine.id } } as any });
    if (existing) return existing;

    const ve = new VehicleEngineEntity();
    ve.pmvModel = model;
    ve.engine = engine;
    return await this.repo.save(ve);
  }

  async findByModel(pmvModelId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const p = Math.max(1, Number(page) || 1);
    const skip = (p - 1) * take;

    const qb = this.repo.createQueryBuilder('ve')
      .leftJoinAndSelect('ve.engine', 'e')
      .leftJoinAndSelect('ve.pmvModel', 'm')
      .where('m.id = :mid', { mid: pmvModelId })
      .orderBy('ve.id', 'ASC')
      .skip(skip)
      .take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: p, limit: take };
  }

  async findByEngine(engineId: number, page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, Number(limit) || 20));
    const p = Math.max(1, Number(page) || 1);
    const skip = (p - 1) * take;

    const qb = this.repo.createQueryBuilder('ve')
      .leftJoinAndSelect('ve.engine', 'e')
      .leftJoinAndSelect('ve.pmvModel', 'm')
      .where('e.id = :eid', { eid: engineId })
      .orderBy('ve.id', 'ASC')
      .skip(skip)
      .take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: p, limit: take };
  }

  async remove(id: number) {
    const ve = await this.repo.findOne({ where: { id } });
    if (!ve) throw new NotFoundException('VehicleEngine link not found');
    await this.repo.delete(id);
    return { id };
  }
}
