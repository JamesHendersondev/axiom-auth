/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { AUTH_CONFIG, UserRole } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant, insertUser, schema } from '@axiom/database';
import { assertApiResponse, getAuthHeaders, getTestBindings } from '@axiom/utils/testing';
import { Secret, TOTP } from 'otpauth';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import app from '../index';
import { clearServicesCache } from '../lib/services';

let testEnv = getTestBindings();

describe('MFA Lifecycle Integration', () => {
  let ctx: TestContext;
  let tenantId: string;
  let user: typeof schema.users.$inferSelect;

  beforeEach(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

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
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
    );

    const body = await assertApiResponse<{ qrCode: string; secret: string }>(
      res,
      'MFA.SETUP_SUCCESS',
    );
    if (body.success) {
      expect(body.data.qrCode).toBeDefined();
      expect(body.data.secret).toBeDefined();
    } else {
      throw new Error('MFA setup failed');
    }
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
        headers: getAuthHeaders(tenantId, token),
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
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
    );

    const body = await assertApiResponse<{ mfaRequired: boolean; mfaToken: string }>(
      res,
      'AUTH.MFA_REQUIRED',
    );
    if (body.success) {
      expect(body.data.mfaToken).toBeDefined();
      expect(body.data.mfaRequired).toBe(true);
    } else {
      throw new Error('Login failed');
    }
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

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ email: user.email, password: 'Password123!' }),
      },
      testEnv,
    );

    const loginBody = await assertApiResponse<{ mfaToken: string }>(loginRes, 'AUTH.MFA_REQUIRED');

    if (loginBody.success) {
      const resMfa = await app.request(
        '/v1/auth/mfa/verify',
        {
          method: 'POST',
          headers: getAuthHeaders(tenantId),
          body: JSON.stringify({ mfaToken: loginBody.data.mfaToken, code: currentToken }),
        },
        testEnv,
      );

      const bodyMfa = await assertApiResponse(resMfa, 'AUTH.LOGIN_SUCCESS');
      const setCookie = bodyMfa.headers['set-cookie'];
      expect(setCookie).toBeTruthy();
      expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
      expect(setCookie).toContain('HttpOnly');
    } else {
      throw new Error('MFA challenge failed');
    }
  });
});
