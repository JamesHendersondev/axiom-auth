/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { UserRole } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant, insertUser, schema } from '@axiom/database';
import { assertApiResponse, getAuthHeaders, getTestBindings } from '@axiom/utils/testing';
import { Secret, TOTP } from 'otpauth';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';

vi.mock('@axiom/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@axiom/utils')>();
  return {
    ...actual,
    isPasswordPwned: vi.fn().mockResolvedValue(false),
  };
});

let testEnv = getTestBindings();

describe('MFA Lifecycle Integration', () => {
  let ctx: TestContext;
  let tenantId: string;
  let user: schema.User;
  let sharedPasswordHash: string;

  beforeAll(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    await ctx.keyService.generateKey('active');
    sharedPasswordHash = await ctx.passwordService.hash('Password123!');
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  beforeEach(async () => {
    const tenant = await insertTenant(ctx.db, { slug: `mfa-tenant-${crypto.randomUUID()}` });
    tenantId = tenant.id;

    user = await insertUser(ctx.db, tenantId, {
      email: `mfa-user-${crypto.randomUUID()}@test.com`,
    });

    await ctx.db.insert(schema.identities).values({
      userId: user.id,
      provider: 'email',
      providerId: user.email,
      passwordHash: sharedPasswordHash,
    });
  });

  const getAuthToken = async () => {
    return await ctx.tokenService.signAccessToken({
      sub: user.id,
      email: user.email,
      role: UserRole.MEMBER,
      tid: tenantId,
    });
  };

  it('should allow a logged-in user to initiate MFA setup', async () => {
    const token = await getAuthToken();
    const res = await app.request(
      '/v1/mfa/setup',
      { method: 'POST', headers: getAuthHeaders(tenantId, token) },
      testEnv,
      {
        waitUntil: () => {
          /* No-op for testing */
        },
        passThroughOnException: () => {
          /* No-op for testing */
        },
      } as any,
    );

    const body = await assertApiResponse<{ qrCode: string; secret: string }>(
      res,
      'MFA.SETUP_SUCCESS',
    );

    if (!body.success) throw new Error('Response was not successful');

    expect(body.data.qrCode).toBeDefined();
    expect(body.data.secret).toBeDefined();
  });

  it('should allow a user to activate MFA with a valid code', async () => {
    const token = await getAuthToken();
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({ secret: Secret.fromBase32(secret) });

    const res = await app.request(
      '/v1/mfa/activate',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId, token),
        body: JSON.stringify({ code: totp.generate() }),
      },
      testEnv,
      {
        waitUntil: () => {
          /* No-op for testing */
        },
        passThroughOnException: () => {
          /* No-op for testing */
        },
      } as any,
    );

    await assertApiResponse(res, 'MFA.TOTP_ENABLED');
  });

  it('should interrupt login and require MFA if factor is active', async () => {
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({ secret: Secret.fromBase32(secret) });
    await ctx.mfaService.activate(totp.generate(), user.id);

    const res = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
      {
        waitUntil: () => {
          /* No-op for testing */
        },
        passThroughOnException: () => {
          /* No-op for testing */
        },
      } as any,
    );

    const body = await assertApiResponse<{ mfaRequired: boolean; mfaToken: string }>(
      res,
      'AUTH.MFA_REQUIRED',
    );

    if (!body.success) throw new Error('Response was not successful');

    expect(body.data.mfaRequired).toBe(true);
    expect(body.data.mfaToken).toBeDefined();
  });

  it('should complete login after successful MFA verification', async () => {
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({ secret: Secret.fromBase32(secret) });
    await ctx.mfaService.activate(totp.generate(), user.id);

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
      {
        waitUntil: () => {
          /* No-op for testing */
        },
        passThroughOnException: () => {
          /* No-op for testing */
        },
      } as any,
    );

    const loginBody = await assertApiResponse<{ mfaToken: string }>(loginRes, 'AUTH.MFA_REQUIRED');

    if (!loginBody.success) throw new Error('Login response failed');

    const resMfa = await app.request(
      '/v1/auth/mfa/verify',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ mfaToken: loginBody.data.mfaToken, code: totp.generate() }),
      },
      testEnv,
      {
        waitUntil: () => {
          /* No-op for testing */
        },
        passThroughOnException: () => {
          /* No-op for testing */
        },
      } as any,
    );

    await assertApiResponse(resMfa, 'AUTH.LOGIN_SUCCESS');
  });
});
