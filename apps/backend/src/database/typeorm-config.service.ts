import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { AllConfigType } from '../config/config.type.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService<AllConfigType>) { }

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: this.configService.get('database.type', { infer: true }),
      url: this.configService.get('database.url', { infer: true }),
      host: this.configService.get('database.host', { infer: true }),
      port: this.configService.get('database.port', { infer: true }),
      username: this.configService.get('database.username', { infer: true }),
      password: this.configService.get('database.password', { infer: true }),
      database: this.configService.get('database.name', { infer: true }),
      synchronize: this.configService.get('app.nodeEnv', { infer: true }) !== 'production'
        ? this.configService.get('database.synchronize', { infer: true })
        : false,
      dropSchema: false,
      keepConnectionAlive: true,
      logging:
        this.configService.get('app.nodeEnv', { infer: true }) !== 'production',
      entities: [
        join(__dirname, '..', 'address', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'article', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'article-category', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'article-kit-item', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'article-media', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'article-reference', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'commercial-vehicle', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'country', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'engine', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'files', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'language', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'manufacturer', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'pmv-category', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'pmv-model', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'roles', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'statuses', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'supplier', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'vehicle-engine', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'vehicle-linkage', '**', '*.entity{.ts,.js}'),
        join(__dirname, '..', 'auth-local', '**', '*.entity{.ts,.js}'),
      ],
      migrations: [join(__dirname, 'migrations', '**', '*{.ts,.js}')],
      cli: {
        entitiesDir: 'src',

        subscribersDir: 'subscriber',
      },
      extra: {
        // based on https://node-postgres.com/apis/pool
        // max connection pool size
        max: this.configService.get('database.maxConnections', { infer: true }),
        ssl: this.configService.get('database.sslEnabled', { infer: true })
          ? {
            rejectUnauthorized: this.configService.get(
              'database.rejectUnauthorized',
              { infer: true },
            ),
            ca:
              this.configService.get('database.ca', { infer: true }) ??
              undefined,
            key:
              this.configService.get('database.key', { infer: true }) ??
              undefined,
            cert:
              this.configService.get('database.cert', { infer: true }) ??
              undefined,
          }
          : undefined,
      },
    } as TypeOrmModuleOptions;
  }
}