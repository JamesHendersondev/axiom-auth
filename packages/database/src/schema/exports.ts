import * as pg from 'drizzle-orm/pg-core';
import { exportStatusEnum } from './enums';
import { tenants } from './tenants';

export const exportJobs = pg.pgTable('export_jobs', {
  id: pg.uuid('id').primaryKey().defaultRandom(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  status: exportStatusEnum('status').default('PENDING').notNull(),
  storageKey: pg.text('storage_key'),
  error: pg.text('error'),
  expiresAt: pg.timestamp('expires_at').defaultNow().notNull(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updateAt: pg.timestamp('update_at').defaultNow().notNull(),
});

export type ExportJobsEvent = typeof exportJobs.$inferSelect;
export type InsertExportJobsEvent = typeof exportJobs.$inferInsert;
