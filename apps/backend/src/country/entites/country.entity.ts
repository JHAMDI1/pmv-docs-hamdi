import { LanguageEntity } from '../../language/entites/language.entity.js';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';

@Entity('country')
export class CountryEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @Column({ type: 'varchar', length: 2, nullable: true })
  isoCode2: string;

  @Column({ type: 'varchar', length: 3, nullable: true })
  isoCode3: string;

  @Column({ type: 'varchar', length: 3, nullable: true })
  currencyCode: string;

  @ManyToOne(() => LanguageEntity, (language) => language.id, { onDelete: 'CASCADE', nullable: false, eager: true })
  language: LanguageEntity;
}
