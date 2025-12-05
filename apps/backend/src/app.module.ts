import path from 'path';
import { fileURLToPath } from 'url';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmConfigService } from './database/typeorm-config.service.js';
import { DataSourceOptions } from 'typeorm';
import { DataSource } from 'typeorm';
// ENV CONFIG
import { ConfigModule, ConfigService } from '@nestjs/config';
import databaseConfig from './database/config/database.config.js';
import fileConfig from './files/config/file.config.js';
import appConfig from './config/app.config.js';
import mailConfig from './mail/config/mail.config.js';
import { AllConfigType } from './config/config.type.js';
import { ZodValidationPipe, ZodSerializerInterceptor } from 'nestjs-zod';
import { HttpExceptionFilter } from './utils/filters/http-exception.filter.js';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
// SHARED MODULES
import { MinioModule } from './utils/minio/minio.module.js';
import { MulterConfigModule } from './shared/multer-config.module.js';
import { HeaderResolver, I18nModule } from 'nestjs-i18n';
// PROJECT MODULES
import { FilesModule } from './files/files.module.js';
import { MailModule } from './mail/mail.module.js';
import { AuthLocalModule } from './auth-local/auth-local.module.js';
import { LanguageModule } from './language/language.module.js';
import { CountryModule } from './country/country.module.js';
import { PmvCategoryModule } from './pmv-category/pmv-category.module.js';
import { ManufacturerModule } from './manufacturer/manufacturer.module.js';
import { ArticleCategoryModule } from './article-category/article-category.module.js';
import { AddressModule } from './address/address.module.js';
import { SupplierModule } from './supplier/supplier.module.js';
import { ArticleReferenceModule } from './article-reference/article-reference.module.js';
import { ArticleModule } from './article/article.module.js';
import { PmvModelModule } from './pmv-model/pmv-model.module.js';
import { EtlModule } from './etl/etl.module.js';
import { VehicleLinkageModule } from './vehicle-linkage/vehicle-linkage.module.js';
import { DiagnosticsModule } from './diagnostics/diagnostics.module.js';
import { EngineModule } from './engine/engine.module.js';
import { VehicleEngineModule } from './vehicle-engine/vehicle-engine.module.js';
import { ArticleMediaModule } from './article-media/article-media.module.js';
import { ArticleKitItemModule } from './article-kit-item/article-kit-item.module.js';
import { SearchModule } from './search/search.module.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        databaseConfig,
        fileConfig,
        appConfig,
        mailConfig
      ],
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
    AuthLocalModule,
    I18nModule.forRootAsync({
      useFactory: (configService: ConfigService<AllConfigType>) => ({
        fallbackLanguage: configService.getOrThrow('app.fallbackLanguage', {
          infer: true,
        }),
        loaderOptions: { path: path.join(__dirname, '/i18n/'), watch: true },
      }),
      resolvers: [
        {
          use: HeaderResolver,
          useFactory: (configService: ConfigService<AllConfigType>) => {
            return [
              configService.get('app.headerLanguage', {
                infer: true,
              }),
            ];
          },
          inject: [ConfigService],
        },
      ],
      imports: [ConfigModule],
      inject: [ConfigService],
    }),
    MinioModule,
    MulterConfigModule,
    FilesModule,
    MailModule,
    LanguageModule,
    CountryModule,
    PmvCategoryModule,
    ManufacturerModule,
    ArticleCategoryModule,
    AddressModule,
    SupplierModule,
    ArticleReferenceModule,
    ArticleModule,
    PmvModelModule,
    EtlModule,
    VehicleLinkageModule,
    EngineModule,
    VehicleEngineModule,
    ArticleMediaModule,
    ArticleKitItemModule,
    DiagnosticsModule,
    SearchModule
  ],
  controllers: [],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule { }
