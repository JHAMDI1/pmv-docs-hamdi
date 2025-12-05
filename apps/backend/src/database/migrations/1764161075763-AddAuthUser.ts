import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAuthUser1764161075763 implements MigrationInterface {
    name = 'AddAuthUser1764161075763'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_code_trgm"`);
        await queryRunner.query(`
          DO $$
          BEGIN
            IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_schema = 'public' AND table_name = 'auth_user'
            ) THEN
              CREATE TABLE "auth_user" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "email" text NOT NULL,
                "passwordHash" text NOT NULL,
                "name" text,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_9922406dc7d70e20423aeffadf3" PRIMARY KEY ("id")
              );
            END IF;
          END
          $$;
        `);
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_3d29d788cd69d1ddf87e88e01e" ON "auth_user" ("email") `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_supplier_code" ON "article" ("supplierId", "code") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_supplier_code"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_3d29d788cd69d1ddf87e88e01e"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "auth_user"`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_code_trgm" ON "article" ("code") `);
    }

}
