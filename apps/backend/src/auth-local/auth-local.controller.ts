import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthLocalService } from './auth-local.service.js';
import { SignUpDto } from './dtos/sign-up.dto.js';
import { SignInDto } from './dtos/sign-in.dto.js';
import type { Request, Response } from 'express';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

const COOKIE_NAME = 'access_token';

@ApiTags('Authentication')
@Controller('auth')
export class AuthLocalController {
  constructor(
    private readonly auth: AuthLocalService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  @Get('ok')
  ok() {
    return { ok: true };
  }

    @Post('sign-up/email')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully created.' })
  @ApiResponse({ status: 409, description: 'User with this email already exists.' })
  async signUp(@Body() dto: SignUpDto) {
    const user = await this.auth.signUp(dto.email, dto.password, dto.name);
    return { id: user.id, email: user.email, name: user.name };
  }

  @Post('sign-in/email')
  @ApiOperation({ summary: 'Log in a user' })
  @ApiResponse({ status: 200, description: 'User successfully logged in. An httpOnly cookie with the JWT is set.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.validateUser(dto.email, dto.password);
    const token = await this.auth.signToken(user);
    const nodeEnv = (this.config.get<string>('app.nodeEnv', { infer: true }) || process.env.NODE_ENV || 'development').toLowerCase();
    const secure = nodeEnv === 'production' || process.env.COOKIE_SECURE === 'true';
    const domain = process.env.COOKIE_DOMAIN || undefined;
    const sameSite: 'lax' | 'strict' | 'none' = (process.env.COOKIE_SAMESITE as any) || 'lax';
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite,
      secure,
      domain,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return { ok: true };
  }

  @Get('session')
  @ApiOperation({ summary: 'Get current user session' })
  @ApiResponse({ status: 200, description: 'Session data returned.' })
  @ApiResponse({ status: 401, description: 'Not authenticated.' })
  async session(@Req() req: Request) {
    const token = (req as any).cookies?.[COOKIE_NAME];
    if (!token) return { user: null };
    try {
      const payload: any = await this.jwt.verifyAsync(token);
      const user = await this.auth.findById(payload.sub);
      return { user: { id: user.id, email: user.email, name: user.name } };
    } catch {
      return { user: null };
    }
  }

  @Post('sign-out')
  @ApiOperation({ summary: 'Log out a user' })
  @ApiResponse({ status: 200, description: 'User successfully logged out. The session cookie is cleared.' })
  @HttpCode(HttpStatus.OK)
  async signOut(@Res({ passthrough: true }) res: Response) {
    const nodeEnv = (this.config.get<string>('app.nodeEnv', { infer: true }) || process.env.NODE_ENV || 'development').toLowerCase();
    const secure = nodeEnv === 'production' || process.env.COOKIE_SECURE === 'true';
    const domain = process.env.COOKIE_DOMAIN || undefined;
    const sameSite: 'lax' | 'strict' | 'none' = (process.env.COOKIE_SAMESITE as any) || 'lax';
    res.cookie(COOKIE_NAME, '', {
      httpOnly: true,
      sameSite,
      secure,
      domain,
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });
    return { ok: true };
  }
}
