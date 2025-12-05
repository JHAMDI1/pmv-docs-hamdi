import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import EntityHelper from '../../utils/entities/entity-helper.js';
import { ArticleEntity } from '../../article/entities/article.entity.js';

@Entity('article_kit_item')
export class ArticleKitItemEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ArticleEntity, (a) => a.id, { nullable: false, eager: true })
  parentArticle: ArticleEntity;

  @ManyToOne(() => ArticleEntity, (a) => a.id, { nullable: false, eager: true })
  childArticle: ArticleEntity;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  quantity: number | null;

  @Column({ type: 'int', nullable: true })
  sequence: number | null;
}
