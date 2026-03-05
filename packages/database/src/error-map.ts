/** biome-ignore-all lint/style/useNamingConvention: We can't really change these because we used these names in our database Schemas. */
import type { MessageKey } from '@axiom/utils';

export const DB_CONSTRAINT_MAP: Record<string, MessageKey> = {
  users_tenant_email_idx: 'AUTH.USER_ALREADY_EXISTS',
  tenants_slug_unique: 'SYSTEM.INVALID_REQUEST_BODY',
  mfa_factors_user_type_idx: 'MFA.ALREADY_ENABLED',
  identities_user_provider_idx: 'AUTH.INVALID_CREDENTIALS',
  sessions_token_hash_idx: 'AUTH.INVALID_SESSION',
  backup_codes_code_hash_idx: 'SYSTEM.INTERNAL_ERROR',
  tenant_provider_idx: 'SYSTEM.INVALID_REQUEST_BODY',
} as const;

export type KnownDatabaseConstraint = keyof typeof DB_CONSTRAINT_MAP;
