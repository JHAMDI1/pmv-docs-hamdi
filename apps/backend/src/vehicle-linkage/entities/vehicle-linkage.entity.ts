import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique, Index } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { ArticleEntity } from '../../article/entities/article.entity.js';
import { PmvModelEntity } from '../../pmv-model/entities/pmv-model.entity.js';

@Entity('vehicle_linkage')
@Unique('uq_vehicle_linkage_article_model', ['article', 'vehicleModel'])
@Index('idx_vehicle_linkage_article', ['article'])
@Index('idx_vehicle_linkage_model', ['vehicleModel'])
export class VehicleLinkageEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ArticleEntity, (article) => article.id, { nullable: false, eager: true })
  article: ArticleEntity;

  @ManyToOne(() => PmvModelEntity, (model) => model.id, { nullable: false, eager: true })
  vehicleModel: PmvModelEntity;

  @Column({ type: 'int', nullable: true })
  validFromYear: number | null;

  @Column({ type: 'int', nullable: true })
  validToYear: number | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column('jsonb', { nullable: true })
  attributes: Record<string, any> | null;
}
