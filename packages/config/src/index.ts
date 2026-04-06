/** biome-ignore-all lint/style/useNamingConvention: Enums */

export enum KeyStatus {
  ACTIVE = 'active',
  STANDBY = 'standby',
  RETIRED = 'retired',
}

export enum KeyAlgorithm {
  EdDSA = 'EdDSA',
}

export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  MODERATOR = 'moderator',
}

export enum MfaStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
}

export enum MfaType {
  TOTP = 'totp',
}

export enum TokenScope {
  ACCESS = 'access',
  MFA_PENDING = 'mfa_pending',
}

export enum OutboxStatus {
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
}

export enum Permission {
  ORG_DELETE = 'org:delete',
  ORG_UPDATE = 'org:update',
  ORG_READ = 'org:read',

  MEMBER_INVITE = 'member:invite',
  MEMBER_REMOVE = 'member:remove',
  MEMBER_UPDATE = 'member:update',
  MEMBER_READ = 'member:read',
}
export enum SubscriptionStatus {
  TRIALING = 'trialing',
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELED = 'canceled',
  UNPAID = 'unpaid',
}

export enum AxiomEvent {
  // Tenant Events
  TENANT_CREATED = 'TENANT.CREATED',
  TENANT_BRANDING_UPDATED = 'TENANT.BRANDING_UPDATED',

  // Organization Events
  ORGANIZATION_CREATED = 'ORGANIZATION.CREATED',
  ORG_INVITE_CREATED = 'ORG_INVITE.CREATED',

  // User/Auth Events
  USER_REGISTERED = 'USER.REGISTERED',
  USER_LOGIN_SUCCESS = 'USER.LOGIN_SUCCESS',
  USER_MFA_ENABLED = 'USER.MFA_ENABLED',

  // Security Events
  SECURITY_ALERT = 'SECURITY.ALERT',

  // Data Export
  DATA_EXPORT_REQUESTED = 'DATA.EXPORT_REQUESTED',

  // Magic Links
  MAGIC_LINK_REQUESTED = 'AUTH.MAGIC_LINK_REQUESTED',

  // account password reset
  PASSWORD_RECOVERY_REQUESTED = 'AUTH.PASSWORD_RECOVERY_REQUESTED',
}

export enum UserStatus {
  ACTIVE = 'active',
  BANNED = 'banned',
  SUSPENDED = 'suspended',
}

export const KMS_CONFIG = {
  ROTATION_INTERVAL_DAYS: 30,
  GRACE_PERIOD_DAYS: 7,
  TOKEN_EXPIRY_SECONDS: 900,
  CACHE_TTL: {
    PRIVATE_KEY: 3600,
    PUBLIC_KEY: 86400,
    JWKS: 3600,
  },
} as const;

export const RATE_LIMIT_CONFIG = {
  DEFAULT: {
    POINTS: 10,
    DURATION_SECONDS: 60,
  },
  STRICT: {
    POINTS: 5,
    DURATION_SECONDS: 60,
  },
  EMAIL_RESEND: {
    POINTS: 1,
    DURATION_SECONDS: 120,
  },
} as const;

export const SESSION_CONFIG = {
  REFRESH_TOKEN: {
    EXPIRY_DAYS: 30,
    BYTES: 32,
  },
  COOKIE: {
    NAME: 'axiom_refresh',
    MAX_AGE_SECONDS: 2592000,
  },
} as const;

export const AUTH_CONFIG = {
  COOKIE_NAME: '__Host-refresh_token',
  OAUTH_STATE_COOKIE: 'ax_oauth_state',
  OAUTH_CALLBACK_PATH: '/v1/auth/callback',
  SESSION_EXPIRY_SECONDS: 30 * 24 * 60 * 60,
};

export const MFA_CONFIG = {
  ISSUER: 'Axiom',
};

export const OAUTH_CONFIG = {
  GOOGLE: {
    AUTH_URL: 'https://accounts.google.com/o/oauth2/v2/auth',
    TOKEN_URL: 'https://oauth2.googleapis.com/token',
    USER_INFO_URL: 'https://www.googleapis.com/oauth2/v3/userinfo',
    SCOPES: ['openid', 'email', 'profile'],
  },
  GITHUB: {
    AUTH_URL: 'https://github.com/login/oauth/authorize',
    TOKEN_URL: 'https://github.com/login/oauth/access_token',
    USER_URL: 'https://api.github.com/user',
    EMAILS_URL: 'https://api.github.com/user/emails',
    SCOPES: ['read:user', 'user:email'],
  },
} as const;

export const AUDIT_CONFIG = {
  BATCH: {
    MAX_SIZE: 1000,
    FLUSH_INTERVAL_MS: 5000,
    MAX_RETRY_BUFFER_SIZE: 5000,
  },
} as const;

export const STREAM_CONFIG = {
  AUTH_EVENTS: {
    KEY: 'stream:auth:events',
    GROUPS: {
      AUDIT: 'audit-service-group',
      WEBHOOKS: 'webhook-service-group',
    },
  },
} as const;

export const WEBHOOK_CONFIG = {
  MAX_ATTEMPTS: 5,
  INITIAL_BACKOFF_MS: 1000,
} as const;

export const exportStatus = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'] as const;

export * from './oidc.ts';
