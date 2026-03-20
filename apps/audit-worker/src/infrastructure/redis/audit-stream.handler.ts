import type { StreamHandler } from '@axiom/core';
import { logger } from '@axiom/utils';
import { singleton } from 'tsyringe';
import type { BatchProcessor } from '@/infrastructure/clickhouse/batch-processor';
import type { AuditLogEntry } from '@/infrastructure/clickhouse/clickhouse.service';

@singleton()
export class AuditStreamHandler implements StreamHandler {
  constructor(private readonly batchProcessor: BatchProcessor) {}

  async handle(
    eventName: string,
    payload: Record<string, unknown>,
    messageId: string,
  ): Promise<void> {
    try {
      const entry: AuditLogEntry = {
        id: messageId,
        actorId: String(
          payload.userId || payload.actorId || '00000000-0000-0000-0000-000000000000',
        ),
        tenantId: String(payload.tenantId || '00000000-0000-0000-0000-000000000000'),
        ipAddress: String(payload.ip || payload.ipAddress || '0.0.0.0'),
        event: eventName,
        metadata: JSON.stringify(payload),
        timestamp: new Date().toISOString(),
      };

      this.batchProcessor.push(entry);
    } catch (err) {
      logger.error({ err, messageId }, 'Failed to normalize audit log entry');
    }
  }
}
