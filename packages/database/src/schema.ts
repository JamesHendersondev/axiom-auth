import { MfaStatus, MfaType, OutboxStatus, UserRole } from '@axiom/config';
import { relations } from 'drizzle-orm';
import * as pg from 'drizzle-orm/pg-core';

// -----------------------------------------------------------------------------
// User Roles
// -----------------------------------------------------------------------------

export const rolesEnum = pg.pgEnum('user_roles', [
  UserRole.ADMIN,
  UserRole.MEMBER,
  UserRole.MODERATOR,
]);

export const mfaStatusEnum = pg.pgEnum('mfa_status', [MfaStatus.PENDING, MfaStatus.ACTIVE]);

export const mfaTypeEnum = pg.pgEnum('mfa_type', [MfaType.TOTP]);

export const outboxStatusEnum = pg.pgEnum('outbox_status', [
  OutboxStatus.PENDING,
  OutboxStatus.PROCESSED,
]);

// -----------------------------------------------------------------------------
// Tenants (The Container)
// -----------------------------------------------------------------------------
export const tenants = pg.pgTable('tenants', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  name: pg.text('name').notNull(),
  slug: pg.text('slug').notNull().unique(),
  theme: pg.jsonb('theme').$type<{
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  }>(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});
// -----------------------------------------------------------------------------
// tenant Oauth Configs
// -----------------------------------------------------------------------------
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

// -----------------------------------------------------------------------------
// Users (The Entity)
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
    role: rolesEnum('role').notNull().default(UserRole.MEMBER),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email)],
);

// -----------------------------------------------------------------------------
// Identities (The Credentials)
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
  (table) => [pg.uniqueIndex('identities_user_provider_idx').on(table.userId, table.provider)],
);

// -----------------------------------------------------------------------------
// Outbox
// -----------------------------------------------------------------------------

export const outbox = pg.pgTable('outbox', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  tenantId: pg
    .uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  eventName: pg.text('event_name').notNull(),
  payload: pg.jsonb('payload').notNull(),
  status: outboxStatusEnum('status').notNull().default(OutboxStatus.PENDING),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  processedAt: pg.timestamp('processed_at'),
});

// -----------------------------------------------------------------------------
// KMS Management
// -----------------------------------------------------------------------------

export const keys = pg.pgTable('keys', {
  id: pg.text('id').primaryKey(),
  publicKey: pg.text('public_key').notNull(),
  privateKey: pg.text('private_key').notNull(),
  algorithm: pg.text('algorithm').notNull().default('EdDSA'),
  status: pg.varchar('status', { length: 20 }).notNull().default('active'),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  expiresAt: pg.timestamp('expires_at'),
});

// -----------------------------------------------------------------------------
// Sessions
// -----------------------------------------------------------------------------

export const sessions = pg.pgTable(
  'sessions',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: pg.text('token_hash').notNull(),
    deviceFingerprint: pg.text('device_fingerprint').notNull(),
    ipAddress: pg.text('ip_address'),
    userAgent: pg.text('user_agent'),
    expiresAt: pg.timestamp('expires_at').notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    lastActiveAt: pg.timestamp('last_active_at').defaultNow().notNull(),
  },
  (table) => [
    pg.uniqueIndex('sessions_token_hash_idx').on(table.tokenHash),
    pg.index('sessions_user_id_idx').on(table.userId),
  ],
);

// -----------------------------------------------------------------------------
// mfa_factors
// -----------------------------------------------------------------------------

export const mfaFactors = pg.pgTable(
  'mfa_factors',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    secret: pg.text('secret').notNull(),
    type: mfaTypeEnum('type').notNull().default(MfaType.TOTP),
    status: mfaStatusEnum('status').notNull().default(MfaStatus.PENDING),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('mfa_factors_user_type_idx').on(table.userId, table.type)],
);

// -----------------------------------------------------------------------------
// backup_codes
// -----------------------------------------------------------------------------

export const backupCodes = pg.pgTable(
  'backup_codes',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    userId: pg
      .uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    codeHash: pg.text('code_hash').notNull(),
    usedAt: pg.timestamp('used_at'),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    pg.uniqueIndex('backup_codes_code_hash_idx').on(table.codeHash),
    pg.index('backup_codes_user_id_idx').on(table.userId),
  ],
);

// -----------------------------------------------------------------------------
// apiKeys
// -----------------------------------------------------------------------------

export const apiKeys = pg.pgTable(
  'api_keys',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text().notNull(),
    keyHash: pg.text().notNull(),
    keyPreview: pg.text().notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
    lastUsedAt: pg.timestamp('last_used_at'),
  },
  (table) => [
    pg.uniqueIndex('api_keys_key_hash_idx').on(table.keyHash),
    pg.index('api_keys_tenant_id_idx').on(table.tenantId),
  ],
);

// -----------------------------------------------------------------------------
// organizations
// -----------------------------------------------------------------------------

export const organizations = pg.pgTable(
  'organizations',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text().notNull(),
    slug: pg.text().notNull(),
    logoUrl: pg.text(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    pg.index('organizations_tenant_id_idx').on(table.tenantId),
    pg.index('organizations_slug_idx').on(table.slug),
  ],
);

// -----------------------------------------------------------------------------
// roles
// -----------------------------------------------------------------------------

export const roles = pg.pgTable(
  'roles',
  {
    id: pg.uuid('id').defaultRandom().primaryKey(),
    tenantId: pg
      .uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: pg.text().notNull(),
    description: pg.text(),
    isSystem: pg.boolean().default(false),
    role: rolesEnum('role').notNull().default(UserRole.MEMBER),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
    updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [pg.index('roles_tenant_id_idx').on(table.tenantId)],
);

// -----------------------------------------------------------------------------
// permissions
// -----------------------------------------------------------------------------

export const permissions = pg.pgTable('permissions', {
  id: pg.uuid('id').defaultRandom().primaryKey(),
  key: pg.text().notNull().unique(),
  description: pg.text(),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  updatedAt: pg.timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// rolePermissions
// -----------------------------------------------------------------------------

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

// -----------------------------------------------------------------------------
// organization_members
// -----------------------------------------------------------------------------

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

// -----------------------------------------------------------------------------
// organization_invitations
// -----------------------------------------------------------------------------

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
    email: pg.text().notNull(),
    token: pg.text().notNull(),
    expiresAt: pg.timestamp('expires_at').defaultNow().notNull(),
    createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [pg.uniqueIndex('organization_invitations_token_idx').on(table.token)],
);

// -----------------------------------------------------------------------------
// Relations
// -----------------------------------------------------------------------------
export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  identities: many(identities),
  mfaFactors: many(mfaFactors),
  backupCodes: many(backupCodes),
  organizationMembers: many(organizationMembers),
}));

export const identitiesRelations = relations(identities, ({ one }) => ({
  user: one(users, {
    fields: [identities.userId],
    references: [users.id],
  }),
}));

export const outboxRelations = relations(outbox, ({ one }) => ({
  tenant: one(tenants, {
    fields: [outbox.tenantId],
    references: [tenants.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const mfaFactorsRelations = relations(mfaFactors, ({ one }) => ({
  user: one(users, {
    fields: [mfaFactors.userId],
    references: [users.id],
  }),
}));

export const backupCodesRelations = relations(backupCodes, ({ one }) => ({
  user: one(users, {
    fields: [backupCodes.userId],
    references: [users.id],
  }),
}));

export const tenantOauthConfigsRelations = relations(tenantOauthConfigs, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantOauthConfigs.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantsRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  oauthConfigs: many(tenantOauthConfigs),
  apiKeys: many(apiKeys),
  organizations: many(organizations),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  tenant: one(tenants, {
    fields: [apiKeys.tenantId],
    references: [tenants.id],
  }),
}));

export const organizationsRelations = relations(organizations, ({ many, one }) => ({
  tenant: one(tenants, {
    fields: [organizations.tenantId],
    references: [tenants.id],
  }),
  organizationMembers: many(organizationMembers),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  user: one(users, {
    fields: [organizationMembers.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [organizationMembers.organizationId],
    references: [organizations.id],
  }),
  role: one(roles, {
    fields: [organizationMembers.roleId],
    references: [roles.id],
  }),
}));
