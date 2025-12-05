import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import type { Request } from 'express';

const COOKIE_NAME = 'access_token';

function cookieExtractor(req: Request): string | null {
  if (!req || !req.cookies) return null;
  return req.cookies[COOKIE_NAME] || null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        cookieExtractor,
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('auth.jwtSecret', { infer: true }) || process.env.JWT_SECRET || 'dev-secret',
    });
  }

  async validate(payload: any) {
    return payload;
  }
}
