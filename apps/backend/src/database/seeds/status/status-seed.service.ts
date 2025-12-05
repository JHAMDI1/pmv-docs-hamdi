import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Status } from '../../../statuses/entities/status.entity.js';
import { StatusCodeEnum } from '../../../statuses/statuses.enum.js';

@Injectable()
export class StatusSeedService {
  constructor(
    @InjectRepository(Status)
    private repository: Repository<Status>,
  ) {}

  async run() {
    const desired = [
      { id: 1, name: 'ACTIVE', code: StatusCodeEnum.ACTIVE },
      { id: 2, name: 'INACTIVE', code: StatusCodeEnum.INACTIVE },
    ];

    let inserted = 0;
    for (const s of desired) {
      const existing = await this.repository.findOne({ where: { id: s.id } });
      if (!existing) {
        await this.repository.save(this.repository.create(s));
        inserted++;
      } else {
        const needsUpdate = existing.name !== s.name || existing.code !== s.code;
        if (needsUpdate) {
          existing.name = s.name;
          existing.code = s.code as any;
          await this.repository.save(existing);
        }
      }
    }
    if (inserted > 0) {
      console.log(`✅ Inserted ${inserted} statuses`);
    } else {
      console.log('⏭️ Statuses already exist');
    }
  }
}
