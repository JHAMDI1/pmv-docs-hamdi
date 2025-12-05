import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { ManufacturerEntity } from '../../manufacturer/entities/manufacturer.entity.js';

@Entity('commercial_vehicle')
export class CommercialVehicleEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  name: string;

  @Column({ type: 'int', nullable: false })
  startYear: number;

  @Column({ type: 'int', nullable: false })
  endYear: number;

  @ManyToOne(() => ManufacturerEntity, (manufacturer) => manufacturer.id, { 
    nullable: false, 
    eager: true 
  })
  manufacturer: ManufacturerEntity;

  @Column({ type: 'int', nullable: true })
  maxWeight?: number; // PTAC en kg

  @Column({ type: 'varchar', nullable: true })
  category?: string; // Fourgon, Camion, Bus, etc.

  @Column({ type: 'boolean', default: true })
  canBeDisplayed: boolean;
}
