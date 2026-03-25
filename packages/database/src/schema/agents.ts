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

export const agentKeys = pg.pgTable(
  'agentKeys',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    agentId: pg
      .uuid('agent_id')
      .notNull()
      .references(() => agents.id, { onDelete: 'cascade' }),
    clientId: pg.text().notNull(),
    clientSecretHash: pg.text().notNull(),
    scopes: pg.json().$type<string[]>().notNull(),
    lastUsedAt: pg.timestamp('last_used_at'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('update_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('agentKeys_clientId_unique').on(table.clientId)],
);

export type AgentKeys = typeof agentKeys.$inferSelect;
export type InsertAgentKeys = typeof agentKeys.$inferInsert;
