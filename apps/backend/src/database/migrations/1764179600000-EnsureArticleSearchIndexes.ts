import { MigrationInterface, QueryRunner } from "typeorm";

export class EnsureArticleSearchIndexes1764179600000 implements MigrationInterface {
  name = 'EnsureArticleSearchIndexes1764179600000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_code_btree" ON "article" ("code")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_code_trgm" ON "article" USING GIN ("code" gin_trgm_ops)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_supplier_code" ON "article" ("supplierId", "code")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_supplier_code"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_code_trgm"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_code_btree"`);
    // Note: we keep the pg_trgm extension installed (shared resource). Remove if policy requires:
    // await queryRunner.query(`DROP EXTENSION IF EXISTS "pg_trgm"`);
  }
}
