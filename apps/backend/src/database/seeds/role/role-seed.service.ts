import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../roles/entities/role.entity.js';
import { RoleCodeEnum } from '../../../roles/roles.enum.js';

@Injectable()
export class RoleSeedService {
  constructor(
    @InjectRepository(Role)
    private repository: Repository<Role>,
  ) {}

  async run() {
    const desired = [
      { id: 1, name: 'SUPERADMIN', code: RoleCodeEnum.SUPERADMIN },
      { id: 2, name: 'USER', code: RoleCodeEnum.USER },
      { id: 3, name: 'TENANTADMIN', code: RoleCodeEnum.TENANTADMIN },
      { id: 4, name: 'TENANTEDITOR', code: RoleCodeEnum.TENANTEDITOR },
      { id: 5, name: 'TENANTVIEWER', code: RoleCodeEnum.TENANTVIEWER },
    ];

    let inserted = 0;
    for (const r of desired) {
      const existing = await this.repository.findOne({ where: { id: r.id } });
      if (!existing) {
        await this.repository.save(this.repository.create(r));
        inserted++;
      } else {
        const needsUpdate = existing.name !== r.name || existing.code !== r.code;
        if (needsUpdate) {
          existing.name = r.name;
          existing.code = r.code as any;
          await this.repository.save(existing);
        }
      }
    }
    if (inserted > 0) {
      console.log(`✅ Inserted ${inserted} roles`);
    } else {
      console.log('⏭️ Roles already exist');
    }
  }
}
