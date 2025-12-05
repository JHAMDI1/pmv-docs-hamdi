import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEngineTecdocId1763234942835 implements MigrationInterface {
    name = 'AddEngineTecdocId1763234942835'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "engine" ADD COLUMN IF NOT EXISTS "tecdocId" integer`);
        await queryRunner.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1
            FROM   pg_constraint c
            JOIN   pg_class t ON t.oid = c.conrelid
            WHERE  t.relname = 'engine'
            AND    c.contype = 'u'
            AND    c.conname = 'UQ_c00be82674fbb17b7ff7018b887'
          ) THEN
            ALTER TABLE "engine"
            ADD CONSTRAINT "UQ_c00be82674fbb17b7ff7018b887" UNIQUE ("tecdocId");
          END IF;
        END
        $$;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "engine" DROP CONSTRAINT IF EXISTS "UQ_c00be82674fbb17b7ff7018b887"`);
        await queryRunner.query(`ALTER TABLE "engine" DROP COLUMN IF EXISTS "tecdocId"`);
    }

}
