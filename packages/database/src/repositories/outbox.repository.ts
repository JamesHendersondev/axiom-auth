import { OutboxStatus } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../schema';

export class OutboxRepository {
  constructor(private readonly db: PostgresJsDatabase<typeof schema>) {}

  async findPendingByTenant(tenantId: string, limit = 50) {
    return this.db
      .select()
      .from(schema.outbox)
      .where(
        orm.and(
          orm.eq(schema.outbox.status, OutboxStatus.PENDING),
          orm.eq(schema.outbox.tenantId, tenantId),
        ),
      )
      .limit(limit);
  }

  async findStalePending(limit = 100, staleThresholdMs = 60000) {
    return this.db
      .select()
      .from(schema.outbox)
      .where(
        orm.and(
          orm.eq(schema.outbox.status, OutboxStatus.PENDING),
          orm.lt(schema.outbox.createdAt, new Date(Date.now() - staleThresholdMs)),
        ),
      )
      .limit(limit);
  }

  async markProcessed(ids: string[]) {
    if (ids.length === 0) return;
    return this.db
      .update(schema.outbox)
      .set({ status: OutboxStatus.PROCESSED, processedAt: new Date() })
      .where(orm.inArray(schema.outbox.id, ids));
  }
}
