import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PmvCategoryEntity } from './entities/pmv-category.entity.js';

@Injectable()
export class PmvCategoryService {
    constructor(
        @InjectRepository(PmvCategoryEntity)
        private readonly pmvCategoryRepository: Repository<PmvCategoryEntity>,
    ) { }

    findAll() {
        return this.pmvCategoryRepository.find({
            order: {
                label: 'ASC',
            },
        });
    }

    findOne(id: number) {
        return this.pmvCategoryRepository.findOne({
            where: { id },
        });
    }
}
