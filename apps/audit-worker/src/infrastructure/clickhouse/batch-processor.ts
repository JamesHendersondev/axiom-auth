import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import { type AuditLogEntry, ClickHouseService } from './clickhouse.service';

const MAX_BATCH_SIZE = 1000;
const FLUSH_INTERVAL_MS = 5000;

@singleton()
export class AuditLogBatcher {
  private buffer: AuditLogEntry[] = [];
  private isFlushing = false;

  constructor(@inject(ClickHouseService) private readonly clickhouse: ClickHouseService) {
    setInterval(() => {
      this.flush();
    }, FLUSH_INTERVAL_MS);
  }

  public push(entry: AuditLogEntry): void {
    this.buffer.push(entry);

    if (this.buffer.length >= MAX_BATCH_SIZE && !this.isFlushing) {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    if (this.isFlushing || this.buffer.length === 0) {
      return;
    }

    this.isFlushing = true;

    const toWrite = this.buffer.splice(0);

    try {
      await this.clickhouse.insert(toWrite);
    } catch (error) {
      logger.error(
        { err: error, batchSize: toWrite.length },
        'Failed to flush audit logs to ClickHouse. Moving to retry buffer.',
      );
    } finally {
      this.isFlushing = false;
    }
  }
}
