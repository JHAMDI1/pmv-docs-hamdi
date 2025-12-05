import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ManufacturerEntity } from './entities/manufacturer.entity.js';

@Injectable()
export class ManufacturerService {
    constructor(
        @InjectRepository(ManufacturerEntity)
        private readonly manufacturerRepository: Repository<ManufacturerEntity>,
    ) { }

    async findAll(page?: number, limit?: number) {
        // If no pagination params, return simple array (backward compatible)
        if (page === undefined && limit === undefined) {
            return this.manufacturerRepository.find({
                order: { modelsCount: 'DESC', name: 'ASC' },
            });
        }

        // With pagination
        const take = Math.max(1, Math.min(100, Number(limit) || 50));
        const currentPage = Math.max(1, Number(page) || 1);
        const skip = (currentPage - 1) * take;

        const [items, total] = await this.manufacturerRepository.findAndCount({
            order: { modelsCount: 'DESC', name: 'ASC' },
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
        return this.manufacturerRepository.findOne({
            where: { id },
        });
    }

    async forceUpdateModelsCount() {
        console.log('🔄 Force updating modelsCount using TypeORM connection...');

        await this.manufacturerRepository.query(`
            UPDATE manufacturer m
            SET "modelsCount" = (
                SELECT COUNT(*)::integer
                FROM pmv_model pm
                WHERE pm."manufacturerId" = m.id
            )
        `);

        const verification = await this.manufacturerRepository.query(`
            SELECT COUNT(*) as total FROM manufacturer WHERE "modelsCount" > 0
        `);

        const sample = await this.manufacturerRepository.query(`
            SELECT name, "modelsCount" FROM manufacturer 
            ORDER BY "modelsCount" DESC LIMIT 5
        `);

        console.log('✅ Update completed via TypeORM');
        console.log(`📊 Manufacturers with models: ${verification[0].total}`);
        console.log('🏆 Top 5:', sample);

        return {
            message: 'modelsCount updated successfully',
            manufacturersWithModels: parseInt(verification[0].total),
            top5: sample
        };
    }
}
