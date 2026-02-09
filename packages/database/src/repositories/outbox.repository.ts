import { and, eq, lt } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../schema';

export class OutboxRepository {
  constructor(private readonly db: PostgresJsDatabase<typeof schema>) {}

  async findStalePendingEvents(limit = 100) {
    return this.db
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.status, 'PENDING'),
          lt(schema.outbox.createdAt, new Date(Date.now() - 60000)),
        ),
      )
      .limit(limit);
  }

  async markAsProcessed(id: string) {
    return this.db
      .update(schema.outbox)
      .set({ status: 'PROCESSED', processedAt: new Date() })
      .where(eq(schema.outbox.id, id));
  }
}
