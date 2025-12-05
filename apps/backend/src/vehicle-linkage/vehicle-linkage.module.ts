import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleLinkageEntity } from './entities/vehicle-linkage.entity.js';
import { VehicleLinkageService } from './vehicle-linkage.service.js';
import { VehicleLinkageController } from './vehicle-linkage.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleLinkageEntity])],
  controllers: [VehicleLinkageController],
  providers: [VehicleLinkageService],
})
export class VehicleLinkageModule {}
