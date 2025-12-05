import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, QueryRunner } from 'typeorm';

// Basic types for ETL configuration and metrics
export interface EtlConfig {
  batchSize: number;
  maxRetries: number;
  retryDelay: number;
  enableCheckpoints: boolean;
}

export interface EtlMetrics {
  recordsProcessed: number;
  recordsSucceeded: number;
  recordsFailed: number;
  startTime: Date;
  endTime?: Date;
  processingRate: number;
  currentBatch: number;
  totalBatches: number;
}

interface EtlCheckpoint {
  tableName: string;
  lastProcessedId: number;
  timestamp: Date;
  status: 'running' | 'completed' | 'failed';
}

@Injectable()
export class EtlService {
  private readonly logger = new Logger(EtlService.name);
  private metrics: EtlMetrics;
  private config: EtlConfig;

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {
    this.config = {
      batchSize: 1000,       // Default batch size
      maxRetries: 3,         // Default max retries
      retryDelay: 2000,      // Default retry delay in ms
      enableCheckpoints: true,
    };
    this.initializeMetrics(0);
  }

  /**
   * Initializes or resets the metrics for a new ETL run.
   */
  private initializeMetrics(totalRecords: number): void {
    this.metrics = {
      recordsProcessed: 0,
      recordsSucceeded: 0,
      recordsFailed: 0,
      startTime: new Date(),
      processingRate: 0,
      currentBatch: 0,
      totalBatches: Math.ceil(totalRecords / this.config.batchSize),
    };
  }

  /**
   * Updates the metrics during an ETL run.
   */
  private updateMetrics(succeeded: number, failed: number): void {
    this.metrics.recordsSucceeded += succeeded;
    this.metrics.recordsFailed += failed;
    this.metrics.recordsProcessed = this.metrics.recordsSucceeded + this.metrics.recordsFailed;
    this.metrics.currentBatch++;
    const elapsedTime = (new Date().getTime() - this.metrics.startTime.getTime()) / 1000; // in seconds
    this.metrics.processingRate = elapsedTime > 0 ? this.metrics.recordsProcessed / elapsedTime : 0;
  }

  /**
   * Returns the current ETL metrics.
   */
  getMetrics(): EtlMetrics {
    return this.metrics;
  }

  /**
   * Creates the checkpoint table if it doesn't exist.
   */
  private async ensureCheckpointTableExists(): Promise<void> {
    await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS etl_checkpoints (
        "tableName" VARCHAR(255) PRIMARY KEY,
        "lastProcessedId" BIGINT NOT NULL,
        "timestamp" TIMESTAMPTZ NOT NULL,
        "status" VARCHAR(50) NOT NULL
      );
    `);
  }

  /**
   * Retrieves the last checkpoint for a given table.
   */
  async getLastCheckpoint(tableName: string): Promise<EtlCheckpoint | null> {
    if (!this.config.enableCheckpoints) return null;
    await this.ensureCheckpointTableExists();
    const result = await this.dataSource.query(
      'SELECT * FROM etl_checkpoints WHERE "tableName" = $1',
      [tableName],
    );
    return result[0] || null;
  }

  /**
   * Saves a checkpoint for an ETL process.
   */
  async saveCheckpoint(checkpoint: Omit<EtlCheckpoint, 'batchNumber'>): Promise<void> {
    if (!this.config.enableCheckpoints) return;
    await this.ensureCheckpointTableExists();
    await this.dataSource.query(
      `
      INSERT INTO etl_checkpoints ("tableName", "lastProcessedId", "timestamp", "status")
      VALUES ($1, $2, $3, $4)
      ON CONFLICT ("tableName") DO UPDATE
      SET "lastProcessedId" = EXCLUDED."lastProcessedId",
          "timestamp" = EXCLUDED."timestamp",
          "status" = EXCLUDED."status";
      `,
      [checkpoint.tableName, checkpoint.lastProcessedId, checkpoint.timestamp, checkpoint.status],
    );
  }

  /**
   * Resets a checkpoint for a given table.
   */
  async resetCheckpoint(tableName: string): Promise<{ tableName: string }> {
    await this.ensureCheckpointTableExists();
    await this.dataSource.query('DELETE FROM etl_checkpoints WHERE "tableName" = $1', [tableName]);
    this.logger.log(`🏁 Checkpoint for table '${tableName}' has been reset.`);
    return { tableName };
  }

  // Placeholder for future data processing tasks
  async runFullMigration(): Promise<any> {
    this.logger.log('Full migration process started...');
    // This is where you would implement the logic for a full migration from a new data source.
    // For now, it's just a placeholder.
    return { status: 'not implemented' };
  }
}
