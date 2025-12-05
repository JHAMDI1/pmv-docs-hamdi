import { MigrationInterface, QueryRunner } from "typeorm";

export class AddArticleCodeIndexes1763457128794 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Ensure pg_trgm extension is available for trigram indexes
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);

        // B-Tree index to speed up equality and prefix lookups on code
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "idx_article_code_btree" ON "article" ("code")`
        );

        // Trigram GIN index to accelerate ILIKE / fuzzy searches on code
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "idx_article_code_trgm" ON "article" USING GIN ("code" gin_trgm_ops)`
        );

        // Composite index for supplierId + code exact lookup
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "idx_article_supplier_code" ON "article" ("supplierId", "code")`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop indexes in reverse order
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_article_supplier_code"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_article_code_trgm"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_article_code_btree"`);

        // Optionally drop extension (only if not needed elsewhere)
        await queryRunner.query(`DROP EXTENSION IF EXISTS "pg_trgm"`);
    }

}
