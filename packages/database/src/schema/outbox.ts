import { OutboxStatus } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { outboxStatusEnum } from './enums';
import { tenants } from './tenants';

export const outbox = pg.pgTable('outbox', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  eventName: pg.text('event_name').notNull(),
  payload: pg.jsonb('payload').notNull(),
  status: outboxStatusEnum('status').notNull().default(OutboxStatus.PENDING),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  processedAt: pg.timestamp('processed_at'),
});

export type OutboxEvent = typeof outbox.$inferSelect;
export type InsertOutboxEvent = typeof outbox.$inferInsert;
