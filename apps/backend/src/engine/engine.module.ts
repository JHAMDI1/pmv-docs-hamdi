import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EngineEntity } from './entities/engine.entity.js';
import { EngineService } from './engine.service.js';
import { EngineController } from './engine.controller.js';
import { ManufacturerEntity } from '../manufacturer/entities/manufacturer.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([EngineEntity, ManufacturerEntity])],
  controllers: [EngineController],
  providers: [EngineService],
})
export class EngineModule {}
