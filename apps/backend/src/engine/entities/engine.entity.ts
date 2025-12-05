import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { ManufacturerEntity } from '../../manufacturer/entities/manufacturer.entity.js';

@Entity('engine')
export class EngineEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  code: string;

  @Column({ type: 'varchar' })
  description: string;

  @Column({ type: 'int', nullable: true, unique: true })
  tecdocId: number | null;

  @Column({ type: 'int', nullable: true })
  displacement: number | null;

  @Column({ type: 'int', nullable: true })
  power: number | null;

  @Column({ type: 'varchar', nullable: true })
  fuelType: string | null;

  @ManyToOne(() => ManufacturerEntity, (m) => m.id, { nullable: true, eager: true })
  manufacturer: ManufacturerEntity | null;
}
