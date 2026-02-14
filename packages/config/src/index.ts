/** biome-ignore-all lint/style/useNamingConvention: These are Enum */

export enum KeyStatus {
  ACTIVE = 'active',
  STANDBY = 'standby',
  RETIRED = 'retired',
}

export enum KeyAlgorithm {
  EdDSA = 'EdDSA',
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
  SESSION_EXPIRY_SECONDS: 30 * 24 * 60 * 60,
};

export const TOTP_Config = {
  ISSUER: 'Axiom',
};

export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  MODERATOR = 'moderator',
}
