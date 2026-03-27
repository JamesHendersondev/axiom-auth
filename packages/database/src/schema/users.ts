import { UserRole } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { rolesEnum } from './enums';
import { tenants } from './tenants';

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
    role: rolesEnum('role').notNull().default(UserRole.MEMBER),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
    lastLoginLat: pg.doublePrecision().notNull(),
    lastLoginLong: pg.doublePrecision().notNull(),
    lastLoginAt: pg.timestamp().notNull(),
  },
  (table) => [pg.uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email)],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
