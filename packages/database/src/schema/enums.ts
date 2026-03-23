import { MfaStatus, MfaType, OutboxStatus, SubscriptionStatus, UserRole } from '@axiom/config';
import * as pg from 'drizzle-orm/pg-core';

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
export const subscriptionStatusEnum = pg.pgEnum('subscription_status', [
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.PAST_DUE,
  SubscriptionStatus.CANCELED,
  SubscriptionStatus.UNPAID,
]);

export const exportStatusEnum = pg.pgEnum('export_status', [
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'FAILED',
]);
