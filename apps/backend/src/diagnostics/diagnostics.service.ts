import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DiagnosticsService {
  constructor(private readonly dataSource: DataSource) {}

  async getPgCounts() {
    const pgMinArticles = await this.dataSource.query(
      "SELECT COUNT(*)::int AS count FROM article WHERE specifications ? 'tecdoc' AND (specifications->'tecdoc') ? 'dataSupplierArticleNumber'",
    );
    const vehLinkTotal = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM vehicle_linkage',
    );
    const vehLinkDistinct = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM (SELECT DISTINCT "articleId","vehicleModelId" FROM vehicle_linkage) t',
    );
    return {
      article_min: pgMinArticles?.[0]?.count ?? 0,
      vehicle_linkage_total: vehLinkTotal?.[0]?.count ?? 0,
      vehicle_linkage_distinct_pairs: vehLinkDistinct?.[0]?.count ?? 0,
      timestamp: new Date().toISOString(),
    };
  }

  

  async health() {
    try {
      await this.dataSource.query('SELECT 1');
      return { status: 'ok', timestamp: new Date().toISOString() };
    } catch (error) {
      return { status: 'error', error: error instanceof Error ? error.message : 'unknown', timestamp: new Date().toISOString() };
    }
  }

  async getPgSampleLinkage() {
    const rows = await this.dataSource.query('SELECT "articleId","vehicleModelId" FROM vehicle_linkage LIMIT 1');
    return rows?.[0] ?? null;
  }

  async getPgSampleArticle() {
    const rows = await this.dataSource.query('SELECT id, "supplierId", code FROM article WHERE code IS NOT NULL AND "supplierId" IS NOT NULL LIMIT 1');
    return rows?.[0] ?? null;
  }

  async getSearchHealth(term = 'ABC') {
    const [extRow] = await this.dataSource.query(
      `SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') AS trgm_enabled`,
    );

    const indexes = await this.dataSource.query(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'article' AND indexname IN (
         'idx_article_code_btree','idx_article_code_trgm','idx_article_supplier_code'
       ) ORDER BY indexname`,
    );

    const [codeNotNull] = await this.dataSource.query(
      `SELECT COUNT(*)::int AS count FROM article WHERE code IS NOT NULL`,
    );

    const started = Date.now();
    const sample = await this.dataSource.query(
      `SELECT id FROM article WHERE code ILIKE '%' || $1 || '%' LIMIT 10`,
      [term],
    );
    const elapsedMs = Date.now() - started;

    return {
      trgm_enabled: Boolean(extRow?.trgm_enabled ?? false),
      indexes: (indexes as any[]).map((r: any) => r.indexname),
      code_not_null_count: Number(codeNotNull?.count ?? 0),
      sample_search_term: term,
      sample_search_hits: Array.isArray(sample) ? sample.length : 0,
      sample_search_elapsed_ms: elapsedMs,
      timestamp: new Date().toISOString(),
    };
  }

  /** Count rows in a table (internal use only with whitelisted names) */
  private async countTable(table: string): Promise<number> {
    const rows = await this.dataSource.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
    return Number(rows?.[0]?.count ?? 0);
  }

  /** Foreign key/orphan checks across main relations */
  async getConsistencyReport() {
    const vehicleLinkageOrphansArticle = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM vehicle_linkage vl LEFT JOIN article a ON a.id = vl."articleId" WHERE a.id IS NULL',
    );
    const vehicleLinkageOrphansModel = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM vehicle_linkage vl LEFT JOIN pmv_model m ON m.id = vl."vehicleModelId" WHERE m.id IS NULL',
    );

    const vehicleEngineOrphansModel = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM vehicle_engine ve LEFT JOIN pmv_model m ON m.id = ve."pmvModelId" WHERE m.id IS NULL',
    );
    const vehicleEngineOrphansEngine = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM vehicle_engine ve LEFT JOIN engine e ON e.id = ve."engineId" WHERE e.id IS NULL',
    );

    const articleMediaOrphansArticle = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM article_media am LEFT JOIN article a ON a.id = am."articleId" WHERE a.id IS NULL',
    );
    const articleMediaOrphansFile = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM article_media am LEFT JOIN "file" f ON f.id = am."fileId" WHERE f.id IS NULL',
    );

    const kitParentOrphans = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM article_kit_item k LEFT JOIN article a ON a.id = k."parentArticleId" WHERE a.id IS NULL',
    );
    const kitChildOrphans = await this.dataSource.query(
      'SELECT COUNT(*)::int AS count FROM article_kit_item k LEFT JOIN article a ON a.id = k."childArticleId" WHERE a.id IS NULL',
    );

    return {
      timestamp: new Date().toISOString(),
      vehicle_linkage: {
        missing_article: Number(vehicleLinkageOrphansArticle?.[0]?.count ?? 0),
        missing_model: Number(vehicleLinkageOrphansModel?.[0]?.count ?? 0),
      },
      vehicle_engine: {
        missing_model: Number(vehicleEngineOrphansModel?.[0]?.count ?? 0),
        missing_engine: Number(vehicleEngineOrphansEngine?.[0]?.count ?? 0),
      },
      article_media: {
        missing_article: Number(articleMediaOrphansArticle?.[0]?.count ?? 0),
        missing_file: Number(articleMediaOrphansFile?.[0]?.count ?? 0),
      },
      article_kit_item: {
        missing_parent_article: Number(kitParentOrphans?.[0]?.count ?? 0),
        missing_child_article: Number(kitChildOrphans?.[0]?.count ?? 0),
      },
    };
  }

  /** Consolidated ETL metrics across key tables (PostgreSQL only) */
  async getEtlMetrics() {
    const started = Date.now();

    const tables = [
      'article',
      'vehicle_linkage',
      'vehicle_engine',
      'article_media',
      'article_kit_item',
    ];
    const counts: Record<string, number> = {};
    for (const t of tables) counts[t] = await this.countTable(t);

    const pg = await this.getPgCounts();

    const coherence = await this.getConsistencyReport();

    const elapsedMs = Date.now() - started;
    return {
      timestamp: new Date().toISOString(),
      elapsed_ms: elapsedMs,
      counts,
      pg_summary: pg,
      coherence,
    };
  }
}
