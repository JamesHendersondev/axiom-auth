import * as pg from 'drizzle-orm/pg-core';
import { subscriptionStatusEnum } from './enums';

export const tenants = pg.pgTable('tenants', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  slug: pg.text('slug').notNull().unique(),

  theme: pg.jsonb('theme').$type<{
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  }>(),

  stripeCustomerId: pg.text('stripe_customer_id'),
  subscriptionStatus: subscriptionStatusEnum('subscription_status'),
  planId: pg.uuid('plan_id').references(() => plans.id),
  currentPeriodEnd: pg.timestamp('current_period_end'),

  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type Tenant = typeof tenants.$inferSelect;
export type InsertTenant = typeof tenants.$inferInsert;

export const plans = pg.pgTable('plans', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  stripePriceId: pg.text('stripe_price_id').notNull().unique(),
  limits: pg.jsonb('limits').notNull().$type<{
    maxUsers: number;
    maxOrgs: number;
  }>(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type Plan = typeof plans.$inferSelect;
export type InsertPlan = typeof plans.$inferInsert;

export const tenantOauthConfigs = pg.pgTable(
  'tenant_oauth_configs',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    provider: pg.varchar('provider', { length: 50 }).notNull(),
    clientId: pg.text('client_id').notNull(),
    clientSecret: pg.text('client_secret').notNull(),
    isEnabled: pg.boolean('is_enabled').default(true).notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('tenant_provider_idx').on(table.tenantId, table.provider)],
);
export type TenantOauthConfig = typeof tenantOauthConfigs.$inferSelect;
export type InsertTenantOauthConfig = typeof tenantOauthConfigs.$inferInsert;
export const apiKeys = pg.pgTable(
  'api_keys',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text('name').notNull(),
    keyHash: pg.text('keyHash').notNull(),
    keyPreview: pg.text('keyPreview').notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
    lastUsedAt: pg.timestamp('last_used_at'),
  },
  (table) => [
    pg.uniqueIndex('api_keys_key_hash_idx').on(table.keyHash),
    pg.index('api_keys_tenant_id_idx').on(table.tenantId),
  ],
);
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;
