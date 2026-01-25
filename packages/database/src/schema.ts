import * as pg from 'drizzle-orm/pg-core';

// -----------------------------------------------------------------------------
// 1. Tenants (The Container)
// -----------------------------------------------------------------------------
export const tenants = pg.pgTable('tenants', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  slug: pg.text('slug').notNull().unique(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 2. Users (The Entity)
// -----------------------------------------------------------------------------
export const users = pg.pgTable(
  'users',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    email: pg.text('email').notNull(),
    name: pg.text('name'),
    role: pg.varchar('role', { length: 50 }).notNull().default('member'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email)],
);

// -----------------------------------------------------------------------------
// 3. Identities (The Credentials)
// -----------------------------------------------------------------------------
export const identities = pg.pgTable(
  'identities',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: pg.varchar('provider', { length: 50 }).notNull(),
    providerId: pg.text('provider_id').notNull(),
    passwordHash: pg.text('password_hash'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    lastSignInAt: pg.timestamp('last_sign_in_at'),
  },
  (table) => [pg.uniqueIndex('identities_provider_idx').on(table.provider, table.providerId)],
);
