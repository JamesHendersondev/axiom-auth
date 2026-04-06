/** biome-ignore-all lint/style/useNamingConvention: Oidc */

import * as v from 'valibot';
import { describe, it, expect } from 'vitest';
import { app } from '../index';
import { getTestBindings, mockExecutionContext } from '@axiom/utils/testing';

const OidcDiscoverySchema = v.object({
  issuer: v.pipe(v.string(), v.url()),
  authorization_endpoint: v.pipe(v.string(), v.url()),
  token_endpoint: v.pipe(v.string(), v.url()),
  jwks_uri: v.pipe(v.string(), v.url()),
  userinfo_endpoint: v.pipe(v.string(), v.url()),

  response_types_supported: v.pipe(v.array(v.string()), v.minLength(1)),
  subject_types_supported: v.pipe(v.array(v.string()), v.minLength(1)),
  id_token_signing_alg_values_supported: v.pipe(v.array(v.string()), v.minLength(1)),

  scopes_supported: v.optional(v.array(v.string())),
  claims_supported: v.optional(v.array(v.string())),

  token_endpoint_auth_methods_supported: v.optional(v.array(v.string())),
});

describe('OIDC Discovery Compliance (Valibot)', () => {
  const testEnv = getTestBindings();

  it('should return a valid OIDC discovery document with correct headers', async () => {
    const res = await app.request(
      '/.well-known/openid-configuration',
      { method: 'GET' },
      testEnv,
      mockExecutionContext,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('application/json');

    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const body = await res.json();
    const result = v.safeParse(OidcDiscoverySchema, body);

    if (!result.success) {
      throw new Error(JSON.stringify(result.issues, null, 2));
    }

    expect(result.success).toBe(true);
  });

  it('should serve identical metadata on the OAuth 2.0 Authorization Server path', async () => {
    const res = await app.request(
      '/.well-known/oauth-authorization-server',
      { method: 'GET' },
      testEnv,
      mockExecutionContext,
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    const result = v.safeParse(OidcDiscoverySchema, body);

    expect(result.success).toBe(true);
  });
});
