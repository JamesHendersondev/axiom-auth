import { UserRole } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { rolesEnum } from './enums';
import { tenants } from './tenants';
import { users } from './users';

export const organizations = pg.pgTable(
  'organizations',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text('name').notNull(),
    slug: pg.text('slug').notNull(),
    logoUrl: pg.text('logoUrl'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    pg.index('organizations_tenant_id_idx').on(table.tenantId),
    pg.index('organizations_slug_idx').on(table.slug),
  ],
);

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;

export const roles = pg.pgTable(
  'roles',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text('name').notNull(),
    description: pg.text('description'),
    isSystem: pg.boolean('isSystem').default(false),
    role: rolesEnum('role').notNull().default(UserRole.MEMBER),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.index('roles_tenant_id_idx').on(table.tenantId)],
);

export type Role = typeof roles.$inferSelect;
export type InsertRole = typeof roles.$inferInsert;

export const permissions = pg.pgTable('permissions', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  key: pg.text('key').notNull().unique(),
  description: pg.text('description'),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

export type PermissionRecord = typeof permissions.$inferSelect;
export type InsertPermissionRecord = typeof permissions.$inferInsert;

export const rolePermissions = pg.pgTable(
  'role_permissions',
  {
    roleId: pg
      .uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: pg
      .uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' }),
  },
  (table) => [pg.primaryKey({ columns: [table.roleId, table.permissionId] })],
);

export type RolePermission = typeof rolePermissions.$inferSelect;
export type InsertRolePermission = typeof rolePermissions.$inferInsert;

export const organizationMembers = pg.pgTable(
  'organization_members',
  {
    organizationId: pg
      .uuid('organizationId_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roleId: pg
      .uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    pg.index('organization_members_organization_id_idx').on(table.organizationId),
    pg.index('organization_members_user_id_idx').on(table.userId),
  ],
);

export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type InsertOrganizationMember = typeof organizationMembers.$inferInsert;

export const organizationInvitations = pg.pgTable(
  'organization_invitations',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    organizationId: pg
      .uuid('organizations_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    roleId: pg
      .uuid('role_id')
      .notNull()
      .references(() => roles.id),
    invitedBy: pg
      .uuid('invited_by_id')
      .notNull()
      .references(() => users.id),
    email: pg.text('email').notNull(),
    token: pg.text('token').notNull(),
    expiresAt: pg.timestamp('expires_at').defaultNow().notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('organization_invitations_token_idx').on(table.token)],
);

export type OrganizationInvitation = typeof organizationInvitations.$inferSelect;
export type InsertOrganizationInvitation = typeof organizationInvitations.$inferInsert;
