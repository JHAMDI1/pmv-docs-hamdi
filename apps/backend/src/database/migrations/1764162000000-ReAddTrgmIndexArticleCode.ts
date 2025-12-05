import { MigrationInterface, QueryRunner } from "typeorm";

export class ReAddTrgmIndexArticleCode1764162000000 implements MigrationInterface {
  name = 'ReAddTrgmIndexArticleCode1764162000000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_code_trgm" ON "article" USING GIN ("code" gin_trgm_ops)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_code_trgm"`);
  }
}
