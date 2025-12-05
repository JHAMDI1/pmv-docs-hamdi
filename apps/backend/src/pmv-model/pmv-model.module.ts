import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PmvModelService } from './pmv-model.service.js';
import { PmvModelController } from './pmv-model.controller.js';
import { PmvModelEntity } from './entities/pmv-model.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([PmvModelEntity])],
  controllers: [PmvModelController],
  providers: [PmvModelService],
})
export class PmvModelModule {}
