import { MigrationInterface, QueryRunner } from "typeorm";

export class AddArticleSupplierCodeUnique1763473018666 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
          DO $$
          BEGIN
            -- Drop legacy non-unique composite index if exists
            IF EXISTS (
              SELECT 1 FROM pg_class c WHERE c.relname = 'idx_article_supplier_code'
            ) THEN
              DROP INDEX IF EXISTS "idx_article_supplier_code";
            END IF;

            -- Create unique index and attach as table constraint if not already present
            IF NOT EXISTS (
              SELECT 1 FROM pg_class c WHERE c.relname = 'ux_article_supplier_code'
            ) THEN
              CREATE UNIQUE INDEX "ux_article_supplier_code" ON "article" ("supplierId", "code");
            END IF;

            IF NOT EXISTS (
              SELECT 1 FROM pg_constraint WHERE conname = 'uq_article_supplier_code'
            ) THEN
              ALTER TABLE "article" ADD CONSTRAINT "uq_article_supplier_code" UNIQUE USING INDEX "ux_article_supplier_code";
            END IF;
          END$$;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
          DO $$
          BEGIN
            -- Drop table constraint and unique index
            IF EXISTS (
              SELECT 1 FROM pg_constraint WHERE conname = 'uq_article_supplier_code'
            ) THEN
              ALTER TABLE "article" DROP CONSTRAINT "uq_article_supplier_code";
            END IF;

            DROP INDEX IF EXISTS "ux_article_supplier_code";

            -- Recreate legacy non-unique composite index for compatibility
            CREATE INDEX IF NOT EXISTS "idx_article_supplier_code" ON "article" ("supplierId", "code");
          END$$;
        `);
    }

}
