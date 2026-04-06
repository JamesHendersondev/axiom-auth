import { UserRole, UserStatus } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { rolesEnum } from './enums';
import { tenants } from './tenants';

export const userStatusEnum = pg.pgEnum('user_status', [
  UserStatus.ACTIVE,
  UserStatus.BANNED,
  UserStatus.SUSPENDED,
]);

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
    status: userStatusEnum('status').notNull().default(UserStatus.ACTIVE),
    avatarUrl: pg.text('avatar_url'),
    emailVerifiedAt: pg.timestamp('email_verified_at'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
    lastLoginLat: pg.doublePrecision(),
    lastLoginLong: pg.doublePrecision(),
    lastLoginAt: pg.timestamp(),
  },
  (table) => [pg.uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email)],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
