import { MigrationInterface, QueryRunner } from "typeorm";

export class AddVehicleLinkageUqAndIndexes1763326451737 implements MigrationInterface {
    name = 'AddVehicleLinkageUqAndIndexes1763326451737'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_article_specifications_gin"`);
        await queryRunner.query(`ALTER TABLE "manufacturer" DROP CONSTRAINT IF EXISTS "UQ_manufacturer_manufacturerId"`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_vehicle_linkage_model" ON "vehicle_linkage" ("vehicleModelId") `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_vehicle_linkage_article" ON "vehicle_linkage" ("articleId") `);
        await queryRunner.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1
            FROM   pg_constraint c
            JOIN   pg_class t ON t.oid = c.conrelid
            WHERE  t.relname = 'vehicle_linkage'
            AND    c.contype = 'u'
            AND    c.conname = 'uq_vehicle_linkage_article_model'
          ) THEN
            ALTER TABLE "vehicle_linkage" ADD CONSTRAINT "uq_vehicle_linkage_article_model" UNIQUE ("articleId", "vehicleModelId");
          END IF;
        END
        $$;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vehicle_linkage" DROP CONSTRAINT IF EXISTS "uq_vehicle_linkage_article_model"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_vehicle_linkage_article"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."idx_vehicle_linkage_model"`);
        await queryRunner.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1
            FROM   pg_constraint c
            JOIN   pg_class t ON t.oid = c.conrelid
            WHERE  t.relname = 'manufacturer'
            AND    c.contype = 'u'
            AND    c.conname = 'UQ_manufacturer_manufacturerId'
          ) THEN
            ALTER TABLE "manufacturer" ADD CONSTRAINT "UQ_manufacturer_manufacturerId" UNIQUE ("manufacturerId");
          END IF;
        END
        $$;
        `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_article_specifications_gin" ON "article" ("specifications") `);
    }

}
