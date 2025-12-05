import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOutboxAndTriggers1764175000000 implements MigrationInterface {
    name = 'CreateOutboxAndTriggers1764175000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS outbox (
              id BIGSERIAL PRIMARY KEY,
              table_name TEXT NOT NULL,
              op TEXT NOT NULL CHECK (op IN ('insert','update','delete')),
              record_id INTEGER,
              article_id INTEGER,
              payload JSONB,
              occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              processed BOOLEAN NOT NULL DEFAULT false,
              processed_at TIMESTAMPTZ,
              attempts INTEGER NOT NULL DEFAULT 0,
              error TEXT
            );
        `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_outbox_processed_id ON outbox(processed, id)`);

        // Article trigger
        await queryRunner.query(`
          CREATE OR REPLACE FUNCTION outbox_article() RETURNS trigger AS $$
          DECLARE
            v_op TEXT := lower(TG_OP);
            v_id INTEGER := COALESCE(NEW.id, OLD.id);
            v_payload JSONB := jsonb_build_object(
              'supplierId', COALESCE(NEW."supplierId", OLD."supplierId"),
              'code', COALESCE(NEW."code", OLD."code")
            );
          BEGIN
            INSERT INTO outbox(table_name, op, record_id, article_id, payload)
              VALUES ('article', v_op, v_id, v_id, v_payload);
            IF (TG_OP = 'DELETE') THEN
              RETURN OLD;
            ELSE
              RETURN NEW;
            END IF;
          END;
          $$ LANGUAGE plpgsql;
        `);
        await queryRunner.query(`
          DROP TRIGGER IF EXISTS trg_outbox_article_aiud ON article;
          CREATE TRIGGER trg_outbox_article_aiud
          AFTER INSERT OR UPDATE OR DELETE ON article
          FOR EACH ROW EXECUTE FUNCTION outbox_article();
        `);

        // Vehicle linkage trigger
        await queryRunner.query(`
          CREATE OR REPLACE FUNCTION outbox_vehicle_linkage() RETURNS trigger AS $$
          DECLARE
            v_op TEXT := lower(TG_OP);
            v_id INTEGER := COALESCE(NEW.id, OLD.id);
            v_article_id INTEGER := COALESCE(NEW."articleId", OLD."articleId");
            v_payload JSONB := jsonb_build_object(
              'articleId', v_article_id,
              'vehicleModelId', COALESCE(NEW."vehicleModelId", OLD."vehicleModelId")
            );
          BEGIN
            INSERT INTO outbox(table_name, op, record_id, article_id, payload)
              VALUES ('vehicle_linkage', v_op, v_id, v_article_id, v_payload);
            IF (TG_OP = 'DELETE') THEN
              RETURN OLD;
            ELSE
              RETURN NEW;
            END IF;
          END;
          $$ LANGUAGE plpgsql;
        `);
        await queryRunner.query(`
          DROP TRIGGER IF EXISTS trg_outbox_vehicle_linkage_aiud ON vehicle_linkage;
          CREATE TRIGGER trg_outbox_vehicle_linkage_aiud
          AFTER INSERT OR UPDATE OR DELETE ON vehicle_linkage
          FOR EACH ROW EXECUTE FUNCTION outbox_vehicle_linkage();
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TRIGGER IF EXISTS trg_outbox_vehicle_linkage_aiud ON vehicle_linkage`);
        await queryRunner.query(`DROP FUNCTION IF EXISTS outbox_vehicle_linkage`);
        await queryRunner.query(`DROP TRIGGER IF EXISTS trg_outbox_article_aiud ON article`);
        await queryRunner.query(`DROP FUNCTION IF EXISTS outbox_article`);
        await queryRunner.query(`DROP TABLE IF EXISTS outbox`);
    }
}
