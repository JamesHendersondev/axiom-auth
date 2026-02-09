import { and, eq, inArray, lt } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../schema';

export class OutboxRepository {
  constructor(private readonly db: PostgresJsDatabase<typeof schema>) {}

  async findPendingByTenant(tenantId: string, limit = 50) {
    return this.db
      .select()
      .from(schema.outbox)
      .where(and(eq(schema.outbox.status, 'PENDING'), eq(schema.outbox.tenantId, tenantId)))
      .limit(limit);
  }

  async findStalePending(limit = 100, staleThresholdMs = 60000) {
    return this.db
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.status, 'PENDING'),
          lt(schema.outbox.createdAt, new Date(Date.now() - staleThresholdMs)),
        ),
      )
      .limit(limit);
  }

  async markProcessed(ids: string[]) {
    if (ids.length === 0) return;
    return this.db
      .update(schema.outbox)
      .set({ status: 'PROCESSED', processedAt: new Date() })
      .where(inArray(schema.outbox.id, ids));
  }
}
