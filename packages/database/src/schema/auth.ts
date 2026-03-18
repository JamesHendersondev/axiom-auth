import { MfaStatus, MfaType } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';
import { mfaStatusEnum, mfaTypeEnum } from './enums';
import { users } from './users';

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

export type Identity = typeof identities.$inferSelect;
export type InsertIdentity = typeof identities.$inferInsert;

export const keys = pg.pgTable('keys', {
  id: pg.text('id').primaryKey(),
  publicKey: pg.text('public_key').notNull(),
  privateKey: pg.text('private_key').notNull(),
  algorithm: pg.text('algorithm').notNull().default('EdDSA'),
  status: pg.varchar('status', { length: 20 }).notNull().default('active'),
  createdAt: pg.timestamp('created_at').defaultNow().notNull(),
  expiresAt: pg.timestamp('expires_at'),
});

export type KeyRecord = typeof keys.$inferSelect;
export type InsertKeyRecord = typeof keys.$inferInsert;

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

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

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

export type MfaFactor = typeof mfaFactors.$inferSelect;
export type InsertMfaFactor = typeof mfaFactors.$inferInsert;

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

export type BackupCode = typeof backupCodes.$inferSelect;
export type InsertBackupCode = typeof backupCodes.$inferInsert;
