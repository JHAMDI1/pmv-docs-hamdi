import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { ArticleEntity } from '../../article/entities/article.entity.js';
import { FileEntity } from '../../files/entities/file.entity.js';

@Entity('article_media')
export class ArticleMediaEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ArticleEntity, (a) => a.id, { nullable: false, eager: true })
  article: ArticleEntity;

  @ManyToOne(() => FileEntity, (f) => f.id, { nullable: false, eager: true })
  file: FileEntity;

  @Column({ type: 'varchar', nullable: true })
  docType: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: false })
  showImmediately: boolean;
}
