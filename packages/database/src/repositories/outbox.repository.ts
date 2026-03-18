import { OutboxStatus } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { outbox } from '../schema/index';

export class OutboxRepository {
  constructor(private readonly db: DatabaseInstance) {}

  async findPendingByTenant(tenantId: string, limit = 50) {
    return this.db
      .select()
      .from(outbox)
      .where(
        orm.and(orm.eq(outbox.status, OutboxStatus.PENDING), orm.eq(outbox.tenantId, tenantId)),
      )
      .limit(limit);
  }

  async findStalePending(limit = 100, staleThresholdMs = 60000) {
    return this.db
      .select()
      .from(outbox)
      .where(
        orm.and(
          orm.eq(outbox.status, OutboxStatus.PENDING),
          orm.lt(outbox.createdAt, new Date(Date.now() - staleThresholdMs)),
        ),
      )
      .limit(limit);
  }

  async markProcessed(ids: string[]) {
    if (ids.length === 0) return;
    return this.db
      .update(outbox)
      .set({ status: OutboxStatus.PROCESSED, processedAt: new Date() })
      .where(orm.inArray(outbox.id, ids));
  }
}
