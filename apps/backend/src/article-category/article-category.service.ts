import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleCategoryEntity } from './entities/article-category.entity.js';

@Injectable()
export class ArticleCategoryService {
    constructor(
        @InjectRepository(ArticleCategoryEntity)
        private readonly articleCategoryRepository: Repository<ArticleCategoryEntity>,
    ) { }

    findAll() {
        return this.articleCategoryRepository.find({
            order: {
                name: 'ASC',
            },
        });
    }

    findOne(id: number) {
        return this.articleCategoryRepository.findOne({
            where: { id },
        });
    }
}
