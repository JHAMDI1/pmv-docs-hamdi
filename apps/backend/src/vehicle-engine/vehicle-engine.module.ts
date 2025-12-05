import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleEngineEntity } from './entities/vehicle-engine.entity.js';
import { VehicleEngineService } from './vehicle-engine.service.js';
import { VehicleEngineController } from './vehicle-engine.controller.js';
import { PmvModelEntity } from '../pmv-model/entities/pmv-model.entity.js';
import { EngineEntity } from '../engine/entities/engine.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleEngineEntity, PmvModelEntity, EngineEntity])],
  controllers: [VehicleEngineController],
  providers: [VehicleEngineService],
})
export class VehicleEngineModule {}
