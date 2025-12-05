import EntityHelper from "../../utils/entities/entity-helper.js";
import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn, JoinColumn, Unique } from "typeorm";
import { ArticleCategoryEntity } from "../../article-category/entities/article-category.entity.js";
import { ArticleReferenceEntity } from "../../article-reference/entities/article-reference.entity.js";
import { LanguageEntity } from "../../language/entites/language.entity.js";
import { SupplierEntity } from "../../supplier/entities/supplier.entity.js";

@Entity('article')
@Index('idx_article_code_btree', ['code'])
@Index('idx_article_supplier_code', ['supplierId', 'code'])
@Unique('uq_article_supplier_code', ['supplierId', 'code'])
export class ArticleEntity extends EntityHelper {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    code: string;

    // 🔥🔥 الحل السحري — jsonb يعاد كما هو من PostgreSQL
    @Column('jsonb', { nullable: true })
    specifications: any;

    @ManyToOne(() => SupplierEntity, { nullable: false, eager: true })
    @JoinColumn({ name: 'supplierId', referencedColumnName: 'id' })
    supplier: SupplierEntity;

    @Column('int', { name: 'supplierId' })
    supplierId: number;

    @ManyToOne(() => ArticleCategoryEntity, (articleCategory: ArticleCategoryEntity) => articleCategory.id, { nullable: false, eager: true })
    @JoinColumn({ name: 'articleCategoryId' })
    articleCategory: ArticleCategoryEntity;

    @Column('int', { name: 'articleCategoryId' })
    articleCategoryId: number;

    @ManyToOne(() => ArticleReferenceEntity, (articleReference: ArticleReferenceEntity) => articleReference.id, { nullable: false, eager: false })
    @JoinColumn({ name: 'articleReferenceId' })
    articleReference: ArticleReferenceEntity;

    @Column('int', { name: 'articleReferenceId' })
    articleReferenceId: number;

    @ManyToOne(() => LanguageEntity, (language: LanguageEntity) => language.id, { nullable: false, eager: false })
    @JoinColumn({ name: 'languageId' })
    language: LanguageEntity;

    @Column('int', { name: 'languageId' })
    languageId: number;
}
