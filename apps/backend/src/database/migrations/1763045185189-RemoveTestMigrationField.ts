import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveTestMigrationField1763045185189 implements MigrationInterface {
    name = 'RemoveTestMigrationField1763045185189'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article" DROP COLUMN IF EXISTS "testMigrationField"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article" ADD "testMigrationField" character varying`);
    }

}
