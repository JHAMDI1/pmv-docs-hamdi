import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthLocalService } from './auth-local.service.js';
import { AuthLocalController } from './auth-local.controller.js';
import { AuthUserEntity } from './entities/auth-user.entity.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([AuthUserEntity]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const nodeEnv = (config.get<string>('app.nodeEnv', { infer: true }) || process.env.NODE_ENV || 'development').toLowerCase();
        let secret = config.get<string>('auth.jwtSecret', { infer: true }) || process.env.JWT_SECRET || '';
        if (!secret) {
          if (nodeEnv === 'production') {
            throw new Error('JWT_SECRET is required in production');
          }
          secret = 'dev-secret';
        }
        const raw = String(config.get<string>('auth.jwtExpiresIn', { infer: true }) ?? process.env.JWT_EXPIRES_IN ?? '7d');
        const parse = (v: string): number => {
          const m = v.match(/^(\d+)([smhd])$/);
          if (m) {
            const n = parseInt(m[1]!, 10);
            const u = m[2]!;
            if (u === 's') return n;
            if (u === 'm') return n * 60;
            if (u === 'h') return n * 3600;
            if (u === 'd') return n * 86400;
          }
          const n = parseInt(v, 10);
          return Number.isFinite(n) ? n : 604800;
        };
        const expiresIn = parse(raw);
        return { secret, signOptions: { expiresIn } };
      },
    }),
  ],
  controllers: [AuthLocalController],
  providers: [AuthLocalService, JwtStrategy],
  exports: [AuthLocalService],
})
export class AuthLocalModule {}
