import * as pg from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export const tenantWebhooks = pg.pgTable('tenant_webhooks', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  url: pg.text().notNull(),
  eventSubscriptions: pg
    .jsonb()
    .$type<{
      primaryColor: string;
      logoUrl: string | null;
      companyName: string;
    }>()
    .notNull(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type TenantWebhooks = typeof tenantWebhooks.$inferSelect;
export type InsertTenantWebhooks = typeof tenantWebhooks.$inferInsert;
