import { MigrationInterface, QueryRunner } from "typeorm";

export class RecreateArticleCodeIndexes1763462982463 implements MigrationInterface {
    name = 'RecreateArticleCodeIndexes1763462982463'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_supplier_code" ON "article" ("supplierId", "code")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_code_btree" ON "article" ("code")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_code_trgm" ON "article" USING GIN ("code" gin_trgm_ops)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_code_trgm"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_code_btree"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_supplier_code"`);
    }

}
