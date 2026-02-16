/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { AUTH_CONFIG, UserRole } from '@axiom/config';
import { TestContext } from '@axiom/core';
import * as schema from '@axiom/database';
import { insertTenant, insertUser } from '@axiom/database';
import { env } from '@axiom/utils';
import { assertApiResponse } from '@axiom/utils/testing';
import { Secret, TOTP } from 'otpauth';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import app from '../index';
import type { AppBindings } from '../types';

const testEnv: AppBindings = {
  APP_ENV: 'test',
  DATABASE_URL: env.DATABASE_URL,
  EDGE_REDIS_URL: env.EDGE_REDIS_URL,
  EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
  AUTH_PEPPER: 'test-pepper-secret-value-123456',
  ALLOWED_ORIGINS: 'http://localhost:3000',
};

describe('MFA Lifecycle Integration', () => {
  let ctx: TestContext;
  let tenantId: string;
  let user: typeof schema.users.$inferSelect;

  beforeEach(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    await ctx.keyService.generateKey('active');

    const tenant = await insertTenant(ctx.db);
    tenantId = tenant.id;

    user = await insertUser(ctx.db, tenantId);

    const passwordHash = await ctx.passwordService.hash('Password123!');
    await ctx.db.insert(schema.identities).values({
      userId: user.id,
      provider: 'email',
      providerId: user.email,
      passwordHash,
    });
  });

  afterEach(async () => {
    await ctx.teardown();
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
      {
        method: 'POST',
        headers: {
          'X-Tenant-Id': tenantId,
          Authorization: `Bearer ${token}`,
        },
      },
      testEnv,
    );

    const body = await assertApiResponse(res, 'MFA.SETUP_SUCCESS');
    expect(body.data).toHaveProperty('qrCode');
    expect(body.data).toHaveProperty('secret');
  });

  it('should allow a user to activate MFA with a valid code', async () => {
    const token = await getAuthToken();

    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
    const currentToken = totp.generate();

    const res = await app.request(
      '/v1/mfa/activate',
      {
        method: 'POST',
        headers: {
          'X-Tenant-Id': tenantId,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: currentToken }),
      },
      testEnv,
    );

    await assertApiResponse(res, 'MFA.TOTP_ENABLED');
  });

  it('should interrupt login and require MFA if factor is active', async () => {
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
    const currentToken = totp.generate();
    await ctx.mfaService.activate(currentToken, user.id);

    const res = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
    );

    const body = (await assertApiResponse(res, 'AUTH.MFA_REQUIRED')) as {
      data: { mfaRequired: boolean };
    };
    expect(body.data).toHaveProperty('mfaToken');
    expect(body.data.mfaRequired).toBe(true);
  });

  it('should complete login after successful MFA verification', async () => {
    const { secret } = await ctx.mfaService.generateSecret(user.email, user.id);
    const totp = new TOTP({
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
    const currentToken = totp.generate();
    await ctx.mfaService.activate(currentToken, user.id);

    const res = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
    );

    const body = (await assertApiResponse(res, 'AUTH.MFA_REQUIRED')) as {
      data: { mfaRequired: boolean; mfaToken: string };
    };
    expect(body.data).toHaveProperty('mfaToken');
    expect(body.data.mfaRequired).toBe(true);

    const resMfa = await app.request(
      '/v1/auth/mfa/verify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ mfaToken: body.data.mfaToken, code: currentToken }),
      },
      testEnv,
    );

    const bodyMfa = await assertApiResponse(resMfa, 'AUTH.LOGIN_SUCCESS');
    const setCookie = bodyMfa.headers['set-cookie'];
    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookie).toContain('HttpOnly');
  });
});
