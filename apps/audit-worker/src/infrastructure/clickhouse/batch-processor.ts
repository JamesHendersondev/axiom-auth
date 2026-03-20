import { AUDIT_CONFIG } from '@axiom/config';
import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import {
  type AuditLogEntry,
  ClickHouseService,
} from '@/infrastructure/clickhouse/clickhouse.service';

const { MAX_SIZE, FLUSH_INTERVAL_MS, MAX_RETRY_BUFFER_SIZE } = AUDIT_CONFIG.BATCH;

@singleton()
export class BatchProcessor {
  private buffer: AuditLogEntry[] = [];
  private retryBuffer: AuditLogEntry[] = [];
  private isFlushing = false;

  constructor(@inject(ClickHouseService) private readonly clickhouse: ClickHouseService) {
    setInterval(() => {
      this.flush();
    }, FLUSH_INTERVAL_MS);
  }

  public push(entry: AuditLogEntry): void {
    this.buffer.push(entry);

    if (this.buffer.length >= MAX_SIZE && !this.isFlushing) {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    if (this.isFlushing || (this.buffer.length === 0 && this.retryBuffer.length === 0)) {
      return;
    }

    this.isFlushing = true;

    const currentBatch = this.buffer.splice(0);
    const toWrite = [...this.retryBuffer.splice(0), ...currentBatch];

    try {
      await this.clickhouse.insert(toWrite);
    } catch (error) {
      logger.error(
        { err: error, batchSize: toWrite.length },
        'Failed to flush audit logs to ClickHouse. Moving to retry buffer.',
      );

      this.retryBuffer.push(...toWrite);

      if (this.retryBuffer.length > MAX_RETRY_BUFFER_SIZE) {
        const overflow = this.retryBuffer.length - MAX_RETRY_BUFFER_SIZE;
        this.retryBuffer.splice(0, overflow);
        logger.warn({ dropped: overflow }, 'Retry buffer overflow. Dropping oldest audit logs.');
      }
    } finally {
      this.isFlushing = false;
    }
  }
}
