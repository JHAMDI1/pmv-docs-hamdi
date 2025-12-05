import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SearchService } from './search.service.js';

@Injectable()
export class OutboxProcessorService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxProcessorService.name);
  private timer: any;
  private running = false;
  private enabled = false;
  private baseIntervalMs = 2000;
  private currentIntervalMs = 2000;
  private maxIntervalMs = 30000;
  private limit = 500;

  constructor(private readonly config: ConfigService, private readonly svc: SearchService) {
    const enabledEnv = process.env.SEARCH_OUTBOX_ENABLED;
    this.enabled = enabledEnv ? enabledEnv === 'true' || enabledEnv === '1' : false;
    this.baseIntervalMs = Number(process.env.SEARCH_OUTBOX_INTERVAL_MS || 2000);
    this.currentIntervalMs = this.baseIntervalMs;
    this.maxIntervalMs = Number(process.env.SEARCH_OUTBOX_MAX_INTERVAL_MS || 30000);
    this.limit = Number(process.env.SEARCH_OUTBOX_BATCH_LIMIT || 500);
  }

  async onModuleInit() {
    if (!this.enabled) return;
    this.scheduleNext();
  }

  async onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async tick() {
    if (this.running) return;
    this.running = true;
    try {
      const res = await this.svc.processOutbox(this.limit);
      if ((res?.processed ?? 0) > 0) {
        // reset backoff
        if (this.currentIntervalMs !== this.baseIntervalMs) {
          this.logger.debug(`Outbox processed ${res.processed}, reset interval to ${this.baseIntervalMs}ms`);
        }
        this.currentIntervalMs = this.baseIntervalMs;
      } else {
        // backoff
        const next = Math.min(this.maxIntervalMs, Math.ceil(this.currentIntervalMs * 2));
        if (next !== this.currentIntervalMs) {
          this.logger.debug(`Outbox empty, backoff interval to ${next}ms`);
        }
        this.currentIntervalMs = next;
      }
    } catch (e: any) {
      this.logger.error(String(e?.message || e));
    } finally {
      this.running = false;
      this.scheduleNext();
    }
  }

  private scheduleNext() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.tick(), this.currentIntervalMs);
  }
}
