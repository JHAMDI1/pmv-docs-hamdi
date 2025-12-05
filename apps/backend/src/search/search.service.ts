import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  private readonly esUrl: string;
  private readonly esUser?: string;
  private readonly esPass?: string;
  private readonly indexName = 'articles_v2';
  private readonly aliasName = 'articles_current';
  private readonly metrics = {
    searchCount: 0,
    searchDurationsMs: [] as number[],
    outboxProcessedTotal: 0,
    outboxFailedTotal: 0,
    lastOutboxRunAt: undefined as string | undefined,
  };

  constructor(private readonly config: ConfigService, private readonly db: DataSource) {
    this.esUrl = process.env.ES_URL || 'http://localhost:9200';
    this.esUser = process.env.ES_USERNAME || undefined;
    this.esPass = process.env.ES_PASSWORD || undefined;
  }

  private headers(extra: Record<string, string> = {}) {
    const h: Record<string, string> = { 'Content-Type': 'application/json', ...extra };
    if (this.esUser && this.esPass) {
      const token = Buffer.from(`${this.esUser}:${this.esPass}`).toString('base64');
      h['Authorization'] = `Basic ${token}`;
    }
    return h;
  }

  private async esFetch(path: string, init?: RequestInit) {
    const res = await fetch(`${this.esUrl}${path}`, {
      ...init,
      headers: this.headers((init?.headers as any) || {}),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      this.logger.error(`ES ${path} ${res.status}: ${text}`);
      throw new Error(`Elasticsearch error ${res.status}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res.text();
  }

  async health() {
    try {
      const health = await this.esFetch('/_cluster/health');
      return { ok: true, health };
    } catch (e: any) {
      return { ok: false, error: e?.message || 'error' };
    }
  }

  private mapping() {
    return {
      settings: {
        index: {
          number_of_shards: 1,
          number_of_replicas: 0,
        },
        analysis: {
          normalizer: {
            code_normalizer: {
              type: 'custom',
              char_filter: [],
              filter: ['lowercase'],
            },
          },
          analyzer: {
            fr_analyzer: { type: 'standard', stopwords: '_french_' },
            en_analyzer: { type: 'standard', stopwords: '_english_' },
            de_analyzer: { type: 'standard', stopwords: '_german_' },
          },
        },
      },
      mappings: {
        dynamic: 'false',
        properties: {
          id: { type: 'long' },
          supplierId: { type: 'integer' },
          code: { type: 'keyword', normalizer: 'code_normalizer' },
          code_norm: { type: 'keyword', normalizer: 'code_normalizer' },
          names: {
            properties: {
              fr: { type: 'text', analyzer: 'fr_analyzer', fields: { keyword: { type: 'keyword' } } },
              en: { type: 'text', analyzer: 'en_analyzer', fields: { keyword: { type: 'keyword' } } },
              de: { type: 'text', analyzer: 'de_analyzer', fields: { keyword: { type: 'keyword' } } },
            },
          },
          categories: { type: 'keyword' },
          ean_norms: { type: 'keyword' },
          oe_norms: { type: 'keyword' },
          vehicleModelIds: { type: 'integer' },
          // Attributes flattened for faceting/search
          attributes: { type: 'flattened' },
        },
      },
    } as const;
  }

  async ensureIndex() {
    // Create index if not exists
    let exists = false;
    try {
      const res = await this.esFetch(`/${this.indexName}`);
      exists = Boolean(res);
    } catch {
      exists = false;
    }
    if (!exists) {
      await this.esFetch(`/${this.indexName}`, {
        method: 'PUT',
        body: JSON.stringify(this.mapping()),
      });
    }
    // Ensure settings compatible with single node
    try {
      await this.esFetch(`/${this.indexName}/_settings`, {
        method: 'PUT',
        body: JSON.stringify({ index: { number_of_replicas: 0 } }),
      });
    } catch { }

    // Make sure index is open
    try {
      await this.esFetch(`/${this.indexName}/_open`, { method: 'POST' });
    } catch { }

    // Alias -> index
    try {
      await this.esFetch(`/_aliases`, {
        method: 'POST',
        body: JSON.stringify({ actions: [{ add: { index: this.indexName, alias: this.aliasName } }] }),
      });
    } catch (e) {
      // ignore if already exists
    }
    // Wait until index is ready (at least yellow)
    try {
      await this.esFetch(`/_cluster/health/${this.indexName}?wait_for_status=yellow&timeout=30s`);
    } catch { }
    // Refresh to allocate shards
    try {
      await this.esFetch(`/${this.indexName}/_refresh`, { method: 'POST' });
    } catch { }
    return { index: this.indexName, alias: this.aliasName };
  }

  async search(q: string, opts: { supplierId?: number; category?: string; modelId?: number; manufacturerId?: number; from?: number; size?: number; exact?: boolean } = {}) {
    // Ensure alias/index exists and is ready
    try {
      await this.esFetch(`/_alias/${this.aliasName}`);
    } catch {
      await this.ensureIndex();
    }
    try {
      await this.esFetch(`/_cluster/health/${this.indexName}?wait_for_status=yellow&timeout=10s`);
    } catch { }

    const must: any[] = [];
    const filter: any[] = [];
    if (q) {
      // Detect if query looks like a part number (must contain at least one digit and be alphanumeric)
      // Examples: ABC123, A38-1185, 4852073J25
      const hasDigit = /\d/.test(q.trim());
      const isPartNumber = opts.exact || (hasDigit && /^[A-Z0-9\-\s]{4,}$/i.test(q.trim()));

      if (isPartNumber) {
        // Normalize query for OE number matching - keep only digits to match indexing format
        const oeNormalized = q.trim().replace(/[^0-9]/g, '');
        const codeNormalized = q.trim().toUpperCase();
        const codeLower = q.trim().toLowerCase();
        // Use term queries for exact part number matching
        must.push({
          bool: {
            should: [
              // Exact code match (case insensitive via both cases)
              { term: { 'code': codeNormalized } },
              { term: { 'code': codeLower } },
              { term: { 'code': q.trim() } },
              // OE number match (digits only)
              ...(oeNormalized.length >= 4 ? [
                { term: { 'oe_norms': oeNormalized } },
                { prefix: { 'oe_norms': oeNormalized } },
              ] : []),
              // EAN match
              { term: { 'ean_norms': q.trim() } },
            ],
            minimum_should_match: 1,
          },
        });
      } else {
        // Use fuzzy match for general text search
        must.push({
          multi_match: {
            query: q,
            fields: ['names.fr^3', 'names.en^2', 'names.de', 'code^2', 'oe_norms', 'ean_norms'],
            type: 'best_fields',
            fuzziness: 'AUTO',
          },
        });
      }
    }
    if (opts.supplierId) filter.push({ term: { supplierId: opts.supplierId } });
    if (opts.category) filter.push({ term: { categories: opts.category } });
    if (opts.modelId) filter.push({ term: { vehicleModelIds: opts.modelId } });

    // If manufacturerId is provided, fetch all modelIds for this manufacturer and filter by them
    if (opts.manufacturerId && !opts.modelId) {
      const modelRows: Array<{ id: number }> = await this.db.query(
        `SELECT id FROM pmv_model WHERE "manufacturerId" = $1`,
        [opts.manufacturerId]
      );
      const modelIds = modelRows.map(r => r.id);
      if (modelIds.length > 0) {
        filter.push({ terms: { vehicleModelIds: modelIds } });
      }
    }

    // Note: We allow empty queries to return all results for stats/aggregations

    const body = {
      from: opts.from ?? 0,
      size: opts.size ?? 10,
      query: { bool: { must, filter } },
      aggs: {
        by_category: { terms: { field: 'categories', size: 100 } },
        by_supplier: { terms: { field: 'supplierId', size: 50 } },
      },
    };

    const t0 = Date.now();
    const res = await this.esFetch(`/${this.aliasName}/_search`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const dt = Date.now() - t0;
    this.metrics.searchCount += 1;
    this.metrics.searchDurationsMs.push(dt);
    if (this.metrics.searchDurationsMs.length > 2000) this.metrics.searchDurationsMs.splice(0, this.metrics.searchDurationsMs.length - 2000);
    return res;
  }

  async suggest(q: string) {
    const res = await this.search(q, { size: 5 });
    const hits = res?.hits?.hits?.map((h: any) => ({ text: h._source?.names?.fr || h._source?.names?.en || h._source?.code }));
    return { suggestions: hits };
  }

  /** Bulk index a slice of articles from PostgreSQL into Elasticsearch */
  async bulkIndex(limit = 1000, offset = 0) {
    await this.ensureIndex();

    const rows: Array<{
      id: number;
      supplierId: number;
      code: string;
      code_norm: string | null;
      name: string | null;
      languageId: number | null;
      articleCategoryId: number | null;
      vehicleModelIds: number[] | null;
      categoryName: string | null;
      ean_norms: string[] | null;
      oe_norms: string[] | null;
      specifications: any;
    }> = await this.db.query(
      `SELECT a.id, a."supplierId", a.code, lower(regexp_replace(a.code,'[^0-9a-z]+','','g')) as code_norm,
              a.name,
              a."languageId" as "languageId",
              a."articleCategoryId" as "articleCategoryId",
              a.specifications,
              COALESCE((SELECT array_agg(vl."vehicleModelId") FROM vehicle_linkage vl WHERE vl."articleId" = a.id), '{}') as "vehicleModelIds",
              COALESCE((SELECT array_agg(lower(regexp_replace(e->>'number','[^0-9a-z]+','','g'))) FROM jsonb_array_elements(a.specifications->'references'->'eaNumbers') e), '{}') as ean_norms,
              COALESCE((SELECT array_agg(lower(regexp_replace(e->>'number','[^0-9a-z]+','','g'))) FROM jsonb_array_elements(a.specifications->'references'->'oeNumbers') e), '{}') as oe_norms
       FROM article a
       ORDER BY a.id
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    );

    let ndjson = '';
    for (const r of rows) {
      const meta = { index: { _index: this.indexName, _id: r.id } };
      // Extract category from TecDoc normalizedDescription - Updated 09:55
      const tecdocCategory = r.specifications?.tecdoc?.normalizedDescription;
      const doc: any = {
        id: r.id,
        supplierId: r.supplierId,
        code: r.code,
        code_norm: r.code_norm ?? undefined,
        names: { fr: r.name || undefined },
        categories: tecdocCategory ? [tecdocCategory] : [],
        ean_norms: r.ean_norms ?? [],
        oe_norms: r.oe_norms ?? [],
        vehicleModelIds: r.vehicleModelIds ?? [],
      };
      ndjson += JSON.stringify(meta) + '\n' + JSON.stringify(doc) + '\n';
    }

    if (ndjson.length > 0) {
      const bulkRes = await this.esFetch('/_bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-ndjson' },
        body: ndjson,
      });
      const took = (bulkRes as any)?.took ?? undefined;
      const errors = Boolean((bulkRes as any)?.errors);
      let errorCount = 0;
      if (errors && Array.isArray((bulkRes as any).items)) {
        for (const it of (bulkRes as any).items) {
          if (it?.index?.error) errorCount++;
        }
      }
      // refresh after bulk
      try {
        await this.esFetch(`/${this.indexName}/_refresh`, { method: 'POST' });
      } catch { }
      return { ok: true, took, count: rows.length, errors, errorCount };
    }
    return { ok: true, took: 0, count: 0, errors: false, errorCount: 0 };
  }

  /** Bulk index using id-based pagination (more efficient than OFFSET) */
  async bulkIndexById(batch = 10000, lastId = 0) {
    await this.ensureIndex();

    const rows: Array<{
      id: number;
      supplierId: number;
      code: string;
      code_norm: string | null;
      name: string | null;
      languageId: number | null;
      articleCategoryId: number | null;
      vehicleModelIds: number[] | null;
      ean_norms: string[] | null;
      oe_norms: string[] | null;
      specifications: any;
    }> = await this.db.query(
      `SELECT a.id,
              a."supplierId" as "supplierId",
              a.code,
              lower(regexp_replace(a.code, '[^0-9a-z]+', '', 'g')) as code_norm,
              a.name,
              a."languageId" as "languageId",
              a."articleCategoryId" as "articleCategoryId",
              a.specifications,
              COALESCE((SELECT array_agg(vl."vehicleModelId") FROM vehicle_linkage vl WHERE vl."articleId" = a.id), '{}') as "vehicleModelIds",
              COALESCE((SELECT array_agg(lower(regexp_replace(e->>'number','[^0-9a-z]+','','g'))) FROM jsonb_array_elements(a.specifications->'references'->'eaNumbers') e), '{}') as ean_norms,
              COALESCE((SELECT array_agg(lower(regexp_replace(e->>'number','[^0-9a-z]+','','g'))) FROM jsonb_array_elements(a.specifications->'references'->'oeNumbers') e), '{}') as oe_norms
       FROM article a
       WHERE a.id > $2
       ORDER BY a.id
       LIMIT $1`,
      [batch, lastId],
    );

    let ndjson = '';
    for (const r of rows) {
      const meta = { index: { _index: this.indexName, _id: r.id } };
      // Extract category from TecDoc normalizedDescription
      const tecdocCategory = r.specifications?.tecdoc?.normalizedDescription;
      const doc: any = {
        id: r.id,
        supplierId: r.supplierId,
        code: r.code,
        code_norm: r.code_norm ?? undefined,
        names: { fr: r.name || undefined },
        categories: tecdocCategory ? [tecdocCategory] : [],
        ean_norms: r.ean_norms ?? [],
        oe_norms: r.oe_norms ?? [],
        vehicleModelIds: r.vehicleModelIds ?? [],
      };
      ndjson += JSON.stringify(meta) + '\n' + JSON.stringify(doc) + '\n';
    }

    let took: number | undefined = undefined;
    let errors = false;
    let errorCount = 0;
    if (ndjson.length > 0) {
      const bulkRes = await this.esFetch('/_bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-ndjson' },
        body: ndjson,
      });
      took = (bulkRes as any)?.took ?? undefined;
      errors = Boolean((bulkRes as any)?.errors);
      if (errors && Array.isArray((bulkRes as any).items)) {
        for (const it of (bulkRes as any).items) {
          if (it?.index?.error) errorCount++;
        }
      }
      try { await this.esFetch(`/${this.indexName}/_refresh`, { method: 'POST' }); } catch { }
    }
    const nextLastId = rows.length > 0 ? rows[rows.length - 1]!.id : lastId;
    return { ok: true, took, count: rows.length, errors, errorCount, lastId, nextLastId, done: rows.length === 0 };
  }

  private async buildDocForArticle(articleId: number) {
    const rows: Array<{
      id: number;
      supplierId: number;
      code: string;
      code_norm: string | null;
      name: string | null;
      languageId: number | null;
      articleCategoryId: number | null;
      vehicleModelIds: number[] | null;
      ean_norms: string[] | null;
      oe_norms: string[] | null;
      deletedAt: string | null;
    }> = await this.db.query(
      `SELECT a.id,
              a."supplierId" as "supplierId",
              a.code,
              lower(regexp_replace(a.code, '[^0-9a-z]+', '', 'g')) as code_norm,
              a.name,
              a."languageId" as "languageId",
              a."articleCategoryId" as "articleCategoryId",
              COALESCE((SELECT array_agg(vl."vehicleModelId") FROM vehicle_linkage vl WHERE vl."articleId" = a.id), '{}') as "vehicleModelIds",
              COALESCE((SELECT array_agg(lower(regexp_replace(e->>'number','[^0-9a-z]+','','g'))) FROM jsonb_array_elements(a.specifications->'references'->'eaNumbers') e), '{}') as ean_norms,
              COALESCE((SELECT array_agg(lower(regexp_replace(e->>'number','[^0-9a-z]+','','g'))) FROM jsonb_array_elements(a.specifications->'references'->'oeNumbers') e), '{}') as oe_norms,
              a."deletedAt" as "deletedAt"
       FROM article a
       WHERE a.id = $1
       LIMIT 1`,
      [articleId],
    );
    const r = rows[0];
    if (!r) return null;
    if (r.deletedAt) return null; // soft-deleted → treat as delete in ES
    return {
      id: r.id,
      supplierId: r.supplierId,
      code: r.code,
      code_norm: r.code_norm ?? undefined,
      names: { fr: r.name || undefined },
      categories: r.articleCategoryId != null ? [String(r.articleCategoryId)] : [],
      ean_norms: r.ean_norms ?? [],
      oe_norms: r.oe_norms ?? [],
      vehicleModelIds: r.vehicleModelIds ?? [],
    } as any;
  }

  /** Process a batch from outbox table to update Elasticsearch incrementally */
  async processOutbox(limit = 1000) {
    await this.ensureIndex();
    const events: Array<{ id: number; table_name: string; op: string; record_id: number | null; article_id: number | null; payload: any }>
      = await this.db.query(`SELECT id, table_name, op, record_id, article_id, payload FROM outbox WHERE processed = false ORDER BY id LIMIT $1`, [limit]);

    let processed = 0;
    let failed = 0;
    for (const ev of events) {
      try {
        const t = ev.table_name;
        if (t === 'article') {
          if (ev.op === 'delete') {
            await this.esFetch(`/${this.indexName}/_doc/${ev.article_id}`, { method: 'DELETE' });
          } else {
            const doc = await this.buildDocForArticle(Number(ev.article_id));
            if (doc) {
              await this.esFetch(`/${this.indexName}/_doc/${doc.id}`, { method: 'PUT', body: JSON.stringify(doc) });
            } else {
              // Row missing or soft-deleted → delete from ES
              await this.esFetch(`/${this.indexName}/_doc/${ev.article_id}`, { method: 'DELETE' });
            }
          }
        } else if (t === 'vehicle_linkage') {
          const aid = Number(ev.article_id);
          const doc = await this.buildDocForArticle(aid);
          if (doc) {
            await this.esFetch(`/${this.indexName}/_doc/${doc.id}`, { method: 'PUT', body: JSON.stringify(doc) });
          }
        }
        await this.db.query(`UPDATE outbox SET processed = true, processed_at = now(), error = NULL WHERE id = $1`, [ev.id]);
        processed++;
      } catch (e: any) {
        failed++;
        await this.db.query(`UPDATE outbox SET attempts = attempts + 1, error = $2 WHERE id = $1`, [ev.id, String(e?.message || e)]);
      }
    }
    try { await this.esFetch(`/${this.indexName}/_refresh`, { method: 'POST' }); } catch { }
    this.metrics.outboxProcessedTotal += processed;
    this.metrics.outboxFailedTotal += failed;
    this.metrics.lastOutboxRunAt = new Date().toISOString();
    return { ok: true, processed, failed };
  }

  private percentile(arr: number[], p: number) {
    if (!arr.length) return 0;
    const a = [...arr].sort((x, y) => x - y);
    const idx = Math.min(a.length - 1, Math.max(0, Math.floor((p / 100) * (a.length - 1))));
    return a[idx];
  }

  getMetrics() {
    const p95 = this.percentile(this.metrics.searchDurationsMs, 95);
    const p99 = this.percentile(this.metrics.searchDurationsMs, 99);
    return {
      searchCount: this.metrics.searchCount,
      p95ms: p95,
      p99ms: p99,
      outboxProcessedTotal: this.metrics.outboxProcessedTotal,
      outboxFailedTotal: this.metrics.outboxFailedTotal,
      lastOutboxRunAt: this.metrics.lastOutboxRunAt,
    };
  }

  async createIndexNamed(targetIndex: string) {
    await this.esFetch(`/${targetIndex}`, {
      method: 'PUT',
      body: JSON.stringify(this.mapping()),
    });
    try {
      await this.esFetch(`/_cluster/health/${targetIndex}?wait_for_status=yellow&timeout=30s`);
    } catch { }
    try {
      await this.esFetch(`/${targetIndex}/_refresh`, { method: 'POST' });
    } catch { }
    return { ok: true, index: targetIndex };
  }

  async reindexTo(targetIndex: string, waitForCompletion = true) {
    const qs = waitForCompletion ? 'wait_for_completion=true' : 'wait_for_completion=false';
    const body = {
      source: { index: this.aliasName },
      dest: { index: targetIndex },
    };
    const res = await this.esFetch(`/_reindex?${qs}`, { method: 'POST', body: JSON.stringify(body) });
    return res;
  }

  async aliasSwap(targetIndex: string) {
    // fetch current alias assignments
    let currentIndices: string[] = [];
    try {
      const aliasInfo = await this.esFetch(`/_alias/${this.aliasName}`);
      currentIndices = Object.keys(aliasInfo || {});
    } catch { }
    const actions: any[] = [];
    for (const idx of currentIndices) actions.push({ remove: { index: idx, alias: this.aliasName } });
    actions.push({ add: { index: targetIndex, alias: this.aliasName } });
    await this.esFetch('/_aliases', { method: 'POST', body: JSON.stringify({ actions }) });
    return { ok: true, alias: this.aliasName, index: targetIndex };
  }
}
