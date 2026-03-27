import * as pg from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';

export const agents = pg.pgTable('agents', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  createdById: pg
    .uuid('created_by_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: pg.text('name').notNull(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
});
export type Agents = typeof agents.$inferSelect;
export type InsertAgents = typeof agents.$inferInsert;

export const agentKeys = pg.pgTable(
  'agent_keys',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    agentId: pg
      .uuid('agent_id')
      .notNull()
      .references(() => agents.id, { onDelete: 'cascade' }),
    clientId: pg.text('client_id').notNull(),
    clientSecretHash: pg.text('client_secret_hash').notNull(),
    scopes: pg.jsonb('scopes').$type<string[]>().notNull().default([]),
    lastUsedAt: pg.timestamp('last_used_at'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('agent_keys_client_id_idx').on(table.clientId)],
);

export type AgentKeys = typeof agentKeys.$inferSelect;
export type InsertAgentKeys = typeof agentKeys.$inferInsert;
