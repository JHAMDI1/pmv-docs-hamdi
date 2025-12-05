import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupplierEntity } from './entities/supplier.entity.js';

@Injectable()
export class SupplierService {
    constructor(
        @InjectRepository(SupplierEntity)
        private readonly supplierRepository: Repository<SupplierEntity>,
    ) { }

    findAll() {
        return this.supplierRepository.find({
            order: {
                name: 'ASC',
            },
        });
    }

    findOne(id: number) {
        return this.supplierRepository.findOne({
            where: { id },
        });
    }
}
