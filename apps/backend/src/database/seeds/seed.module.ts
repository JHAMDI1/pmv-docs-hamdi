import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
// DATASOURCE CONFIG
import { DataSource, DataSourceOptions } from 'typeorm';
import { TypeOrmConfigService } from '../typeorm-config.service.js';
// ENV VARIABLES CONFIG
import appConfig from '../../config/app.config.js';
import databaseConfig from '../config/database.config.js';
// SEED MODULES
import { LanguageSeedModule } from './language/language-seed.module.js';
import { CountrySeedModule } from './country/country-seed.module.js';
import { RoleSeedModule } from './role/role-seed.module.js';
import { StatusSeedModule } from './status/status-seed.module.js';
import { AdminUserSeedModule } from './admin-user/admin-user-seed.module.js';

@Module({
  imports: [
    LanguageSeedModule,
    CountrySeedModule,
    RoleSeedModule,
    StatusSeedModule,
    AdminUserSeedModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig],
      envFilePath: ['.env.local'],
    }),
    TypeOrmModule.forRootAsync({
       useClass: TypeOrmConfigService,
       dataSourceFactory: async (options?: DataSourceOptions) => {
         if (!options) {
           throw new Error('DataSource options are required');
         }
         return new DataSource(options).initialize();
       },
    }),
  ],
})
export class SeedModule {}
