import { Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { PmvModelEntity } from '../../pmv-model/entities/pmv-model.entity.js';
import { EngineEntity } from '../../engine/entities/engine.entity.js';

@Entity('vehicle_engine')
export class VehicleEngineEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => PmvModelEntity, (m) => m.id, { nullable: false, eager: true })
  pmvModel: PmvModelEntity;

  @ManyToOne(() => EngineEntity, (e) => e.id, { nullable: false, eager: true })
  engine: EngineEntity;
}
