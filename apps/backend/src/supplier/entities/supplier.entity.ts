import { CountryEntity } from '../../country/entites/country.entity.js';
import { Entity, Column, PrimaryColumn, Index, ManyToOne } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { FileEntity } from '../../files/entities/file.entity.js';

@Entity('supplier')
export class SupplierEntity extends EntityHelper {
  @PrimaryColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  matchCode: string;
  
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', nullable: true })
  websiteURL: string | null;

  @Column({ type: 'int', default: 0 })
  articlesCount: number;

  @Column({ type: 'int', nullable: true })
  dataVersion: number | null;

  @Column({ type: 'int', nullable: true })
  internalId: number | null;

  @Column({ type: 'boolean', default: false })
  hasNewVersionArticles: boolean;

  @Column({ type: 'int', nullable: true })
  nbrOfArticles: number | null;

  @ManyToOne(() => CountryEntity, (country) => country.id, { onDelete: 'RESTRICT', nullable: false, eager: true })
  originCountry: CountryEntity;

  @ManyToOne(() => FileEntity, (file) => file.id, { onDelete: 'SET NULL', nullable: true, eager: true })
  image: FileEntity | null;
}