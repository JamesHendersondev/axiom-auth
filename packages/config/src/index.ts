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
