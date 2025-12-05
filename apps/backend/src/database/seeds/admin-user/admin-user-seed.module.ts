import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthUserEntity } from '../../../auth-local/entities/auth-user.entity.js';
import { AdminUserSeedService } from './admin-user-seed.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([AuthUserEntity])],
  providers: [AdminUserSeedService],
  exports: [AdminUserSeedService],
})
export class AdminUserSeedModule {}
