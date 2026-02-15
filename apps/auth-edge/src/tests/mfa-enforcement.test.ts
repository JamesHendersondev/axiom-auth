/** biome-ignore-all lint/security/noSecrets:testing... */
/** biome-ignore-all lint/style/useNamingConvention:testing... */

import { TestContext } from '@axiom/core';
import * as schema from '@axiom/database';
import { insertTenant, insertUser } from '@axiom/database';
import { env } from '@axiom/utils';
import { assertApiResponse } from '@axiom/utils/testing';
import { eq } from 'drizzle-orm';
import { TOTP } from 'otpauth';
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

describe('MFA Enforcement & Security', () => {
  let ctx: TestContext;
  let tenantId: string;
  let user: typeof schema.users.$inferSelect;
  const password = 'Password123!';
  const secret = 'JBSWY3DPEHPK3PXP';

  beforeEach(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    await ctx.keyService.generateKey('active');
    const tenant = await insertTenant(ctx.db);
    tenantId = tenant.id;
    user = await insertUser(ctx.db, tenantId);
    const passwordHash = await ctx.passwordService.hash(password);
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

  it('should interrupt login flow when MFA is active', async () => {
    await ctx.db.insert(schema.mfaFactors).values({ userId: user.id, secret, status: 'active' });
    const res = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ email: user.email, password }),
      },
      testEnv,
    );
    const body = (await res.json()) as any;
    expect(res.status).toBe(200);
    expect(body.data.mfaRequired).toBe(true);
  });

  it('should issue full access token after valid TOTP verification', async () => {
    await ctx.db.insert(schema.mfaFactors).values({ userId: user.id, secret, status: 'active' });
    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ email: user.email, password }),
      },
      testEnv,
    );
    const mfaToken = ((await loginRes.json()) as any).data.mfaToken;
    const totp = new TOTP({ secret, algorithm: 'SHA1', digits: 6, period: 30 });
    const code = totp.generate();
    const verifyRes = await app.request(
      '/v1/auth/mfa/verify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ mfaToken, code }),
      },
      testEnv,
    );
    await assertApiResponse(verifyRes, 'AUTH.LOGIN_SUCCESS');
  });

  it('should allow login with a valid backup code and mark it as used', async () => {
    await ctx.db.insert(schema.mfaFactors).values({ userId: user.id, secret, status: 'active' });
    const rawCode = '12345678';
    const codeHash = await ctx.passwordService.hash(rawCode);
    await ctx.db.insert(schema.backupCodes).values({ userId: user.id, codeHash });
    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ email: user.email, password }),
      },
      testEnv,
    );
    const mfaToken = ((await loginRes.json()) as any).data.mfaToken;
    const verifyRes = await app.request(
      '/v1/auth/mfa/verify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantId,
        },
        body: JSON.stringify({ mfaToken, code: rawCode }),
      },
      testEnv,
    );
    await assertApiResponse(verifyRes, 'AUTH.LOGIN_SUCCESS');
    const usedCode = await ctx.db.query.backupCodes.findFirst({
      where: eq(schema.backupCodes.userId, user.id),
    });
    expect(usedCode?.usedAt).not.toBeNull();
  });
});
