import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EtlService } from './etl.service.js';
import { EtlController } from './etl.controller.js';
import { RolesGuard } from '../roles/roles.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([]),
  ],
  controllers: [EtlController],
  providers: [EtlService, RolesGuard],
  exports: [EtlService],
})
export class EtlModule {}

