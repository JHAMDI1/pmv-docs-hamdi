import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUserEntity } from '../../../auth-local/entities/auth-user.entity.js';
import { RoleCodeEnum } from '../../../roles/roles.enum.js';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

@Injectable()
export class AdminUserSeedService {
  constructor(
    @InjectRepository(AuthUserEntity)
    private readonly users: Repository<AuthUserEntity>,
    private readonly config: ConfigService,
  ) {}

  private generateStrongPassword(length = 16): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+[]{};:,.<>?';
    const bytes = randomBytes(length);
    let password = '';
    for (let i = 0; i < length; i++) {
      const n = bytes[i] ?? 0;
      password += chars.charAt(n % chars.length);
    }
    return password;
  }

  async run() {
    const emailEnv = this.config.get<string>('ADMIN_EMAIL') || 'admin@pmv-docs.local';
    const passwordEnv = this.config.get<string>('ADMIN_PASSWORD');
    const nameEnv = this.config.get<string>('ADMIN_NAME') || 'Super Admin';

    // If a user already exists with this email, ensure SUPERADMIN role
    const byEmail = await this.users.findOne({ where: { email: emailEnv } });
    if (byEmail) {
      if (byEmail.roleCode !== RoleCodeEnum.SUPERADMIN) {
        byEmail.roleCode = RoleCodeEnum.SUPERADMIN;
        await this.users.save(byEmail);
        console.log(`🔁 Promoted existing user ${emailEnv} to SUPERADMIN`);
      } else {
        console.log('⏭️ Admin user already exists');
      }
      return;
    }

    // If any SUPERADMIN exists, skip creating another
    const existingSuper = await this.users.findOne({ where: { roleCode: RoleCodeEnum.SUPERADMIN } });
    if (existingSuper) {
      console.log('⏭️ SUPERADMIN already present, skipping admin user creation');
      return;
    }

    const password = passwordEnv || this.generateStrongPassword(16);
    const passwordHash = await bcrypt.hash(password, 10);

    const admin = this.users.create({
      email: emailEnv,
      passwordHash,
      name: nameEnv,
      roleCode: RoleCodeEnum.SUPERADMIN,
    });
    await this.users.save(admin);

    console.log(`✅ Created SUPERADMIN user: ${emailEnv}`);
    if (!passwordEnv) {
      console.log(`🔐 Generated admin password: ${password}`);
    }
  }
}
