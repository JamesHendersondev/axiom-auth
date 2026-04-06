/** biome-ignore-all lint/style/useNamingConvention: Oidc */

// ref: https://openid.net/specs/openid-connect-discovery-1_0.html

export const OIDC_METADATA = {
  issuer: 'https://auth.axiom.com',
  authorization_endpoint: 'https://auth.axiom.com/v1/auth/social/authorize',
  token_endpoint: 'https://auth.axiom.com/v1/auth/token',
  jwks_uri: 'https://auth.axiom.com/.well-known/jwks.json',
  userinfo_endpoint: 'https://auth.axiom.com/v1/user/me',
  response_types_supported: ['code'],
  subject_types_supported: ['public'],
  id_token_signing_alg_values_supported: ['EdDSA'],
  scopes_supported: ['openid', 'profile', 'email', 'offline_access'],

  claims_supported: [
    'sub',
    'iss',
    'auth_time',
    'name',
    'email',
    'email_verified',
    'role',
    'org_id',
  ],

  token_endpoint_auth_methods_supported: ['client_secret_basic', 'client_secret_post'],
} as const;

export type OidcMetadata = typeof OIDC_METADATA;
