import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueManufacturerId1763047200000 implements MigrationInterface {
  name = 'AddUniqueManufacturerId1763047200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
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
          ALTER TABLE "manufacturer"
          ADD CONSTRAINT "UQ_manufacturer_manufacturerId" UNIQUE ("manufacturerId");
        END IF;
      END
      $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "manufacturer" DROP CONSTRAINT IF EXISTS "UQ_manufacturer_manufacturerId";'
    );
  }
}
