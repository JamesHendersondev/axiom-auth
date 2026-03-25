import * as pg from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';

export const agents = pg.pgTable('agents', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenants_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  createdById: pg
    .uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: pg.text().notNull(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
});

export type Agents = typeof agents.$inferSelect;
export type InsertAgents = typeof agents.$inferInsert;
