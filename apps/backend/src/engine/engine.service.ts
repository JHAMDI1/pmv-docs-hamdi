import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EngineEntity } from './entities/engine.entity.js';
import { ManufacturerEntity } from '../manufacturer/entities/manufacturer.entity.js';

interface FindQuery {
  q?: string | null;
  manufacturerId?: number | null;
  page?: number;
  limit?: number;
}

@Injectable()
export class EngineService {
  constructor(
    @InjectRepository(EngineEntity)
    private readonly repo: Repository<EngineEntity>,
    @InjectRepository(ManufacturerEntity)
    private readonly manufacturerRepo: Repository<ManufacturerEntity>,
  ) {}

  async create(input: Partial<EngineEntity> & { manufacturerId?: number | null }) {
    const entity = new EngineEntity();
    entity.code = String(input.code || '').trim();
    entity.description = String(input.description || '').trim();
    entity.tecdocId = input.tecdocId ?? null;
    entity.displacement = input.displacement ?? null;
    entity.power = input.power ?? null;
    entity.fuelType = input.fuelType ?? null;

    if (input.manufacturerId) {
      const m = await this.manufacturerRepo.findOne({ where: { id: input.manufacturerId } });
      if (!m) throw new NotFoundException('Manufacturer not found');
      entity.manufacturer = m;
    } else {
      entity.manufacturer = null;
    }

    return await this.repo.save(entity);
  }

  async findAll(query: FindQuery) {
    const take = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const page = Math.max(1, Number(query.page) || 1);
    const skip = (page - 1) * take;

    const qb = this.repo.createQueryBuilder('e');
    qb.orderBy('e.id', 'ASC').skip(skip).take(take);

    if (query.q && query.q.trim().length) {
      qb.andWhere('(e.code ILIKE :q OR e.description ILIKE :q)', { q: `%${query.q}%` });
    }
    if (query.manufacturerId) {
      qb.andWhere('e.manufacturerId = :mid', { mid: Number(query.manufacturerId) });
    }

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit: take };
  }

  async findOne(id: number) {
    const e = await this.repo.findOne({ where: { id } });
    if (!e) throw new NotFoundException('Engine not found');
    return e;
  }

  async update(id: number, input: Partial<EngineEntity> & { manufacturerId?: number | null }) {
    const e = await this.repo.findOne({ where: { id } });
    if (!e) throw new NotFoundException('Engine not found');

    if (input.code !== undefined) e.code = String(input.code).trim();
    if (input.description !== undefined) e.description = String(input.description).trim();
    if (input.tecdocId !== undefined) e.tecdocId = input.tecdocId;
    if (input.displacement !== undefined) e.displacement = input.displacement;
    if (input.power !== undefined) e.power = input.power;
    if (input.fuelType !== undefined) e.fuelType = input.fuelType;

    if (input.manufacturerId !== undefined) {
      if (input.manufacturerId === null) {
        e.manufacturer = null;
      } else {
        const m = await this.manufacturerRepo.findOne({ where: { id: input.manufacturerId } });
        if (!m) throw new NotFoundException('Manufacturer not found');
        e.manufacturer = m;
      }
    }

    return await this.repo.save(e);
  }

  async remove(id: number) {
    const e = await this.repo.findOne({ where: { id } });
    if (!e) throw new NotFoundException('Engine not found');
    await this.repo.delete(id);
    return { id };
  }
}
