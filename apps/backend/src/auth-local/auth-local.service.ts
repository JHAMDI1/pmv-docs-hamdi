import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUserEntity } from './entities/auth-user.entity.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthLocalService {
  constructor(
    @InjectRepository(AuthUserEntity)
    private readonly users: Repository<AuthUserEntity>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async signUp(email: string, password: string, name?: string | null): Promise<AuthUserEntity> {
    const existing = await this.users.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.users.create({ email, passwordHash, name: name ?? null });
    return await this.users.save(user);
  }

  async validateUser(email: string, password: string): Promise<AuthUserEntity> {
    const user = await this.users.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async signToken(user: AuthUserEntity): Promise<string> {
    const payload = { sub: user.id, email: user.email, roleCode: (user as any).roleCode };
    return await this.jwt.signAsync(payload);
  }

  async findById(id: string): Promise<AuthUserEntity> {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }
}
