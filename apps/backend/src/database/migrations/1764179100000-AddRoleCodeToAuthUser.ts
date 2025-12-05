import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRoleCodeToAuthUser1764179100000 implements MigrationInterface {
  name = 'AddRoleCodeToAuthUser1764179100000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "auth_user" ADD COLUMN IF NOT EXISTS "roleCode" integer`);
    await queryRunner.query(`UPDATE "auth_user" SET "roleCode" = 2 WHERE "roleCode" IS NULL`);
    await queryRunner.query(`ALTER TABLE "auth_user" ALTER COLUMN "roleCode" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "auth_user" ALTER COLUMN "roleCode" SET DEFAULT 2`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "auth_user" DROP COLUMN IF EXISTS "roleCode"`);
  }
}
