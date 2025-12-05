import { MigrationInterface, QueryRunner } from "typeorm";

export class Lastmigration1763462597818 implements MigrationInterface {
    name = 'Lastmigration1763462597818'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."idx_article_code_btree"`);
        await queryRunner.query(`DROP INDEX "public"."idx_article_code_trgm"`);
        await queryRunner.query(`DROP INDEX "public"."idx_article_supplier_code"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "idx_article_supplier_code" ON "article" ("code", "supplierId") `);
        await queryRunner.query(`CREATE INDEX "idx_article_code_trgm" ON "article" ("code") `);
        await queryRunner.query(`CREATE INDEX "idx_article_code_btree" ON "article" ("code") `);
    }

}
