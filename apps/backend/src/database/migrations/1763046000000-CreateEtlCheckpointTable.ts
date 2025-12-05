import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateEtlCheckpointTable1763046000000 implements MigrationInterface {
    name = 'CreateEtlCheckpointTable1763046000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Table pour les checkpoints ETL (reprise sur panne)
        await queryRunner.query(`
            CREATE TABLE etl_checkpoint (
                id SERIAL PRIMARY KEY,
                table_name VARCHAR(100) NOT NULL UNIQUE,
                last_processed_id INTEGER NOT NULL DEFAULT 0,
                batch_number INTEGER NOT NULL DEFAULT 0,
                timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
                status VARCHAR(20) NOT NULL DEFAULT 'running',
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            )
        `);

        // Index pour performance
        await queryRunner.query(`
            CREATE INDEX idx_etl_checkpoint_table_name ON etl_checkpoint (table_name)
        `);

        await queryRunner.query(`
            CREATE INDEX idx_etl_checkpoint_status ON etl_checkpoint (status)
        `);

        // Table pour les logs ETL détaillés
        await queryRunner.query(`
            CREATE TABLE etl_log (
                id SERIAL PRIMARY KEY,
                table_name VARCHAR(100) NOT NULL,
                batch_number INTEGER NOT NULL,
                record_id INTEGER,
                operation VARCHAR(20) NOT NULL,
                status VARCHAR(20) NOT NULL,
                error_message TEXT,
                processing_time_ms INTEGER,
                created_at TIMESTAMP NOT NULL DEFAULT NOW()
            )
        `);

        // Index pour les logs
        await queryRunner.query(`
            CREATE INDEX idx_etl_log_table_batch ON etl_log (table_name, batch_number)
        `);

        await queryRunner.query(`
            CREATE INDEX idx_etl_log_status ON etl_log (status)
        `);

        // Table pour les métriques ETL
        await queryRunner.query(`
            CREATE TABLE etl_metrics (
                id SERIAL PRIMARY KEY,
                migration_name VARCHAR(100) NOT NULL,
                start_time TIMESTAMP NOT NULL,
                end_time TIMESTAMP,
                total_records INTEGER NOT NULL DEFAULT 0,
                processed_records INTEGER NOT NULL DEFAULT 0,
                succeeded_records INTEGER NOT NULL DEFAULT 0,
                failed_records INTEGER NOT NULL DEFAULT 0,
                processing_rate DECIMAL(10,2) DEFAULT 0,
                error_rate DECIMAL(5,4) DEFAULT 0,
                status VARCHAR(20) NOT NULL DEFAULT 'running',
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            )
        `);

        // Index pour les métriques
        await queryRunner.query(`
            CREATE INDEX idx_etl_metrics_migration_name ON etl_metrics (migration_name)
        `);

        await queryRunner.query(`
            CREATE INDEX idx_etl_metrics_status ON etl_metrics (status)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Supprimer les tables ETL
        await queryRunner.query(`DROP TABLE IF EXISTS etl_metrics`);
        await queryRunner.query(`DROP TABLE IF EXISTS etl_log`);
        await queryRunner.query(`DROP TABLE IF EXISTS etl_checkpoint`);
    }
}
