/** biome-ignore-all lint/security/noSecrets: Testing credentials */
/** biome-ignore-all lint/style/useNamingConvention: Testing environment */

import { TestContext } from '@axiom/core';
import { insertIdentity, insertTenant, insertUser, type schema } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { Hono } from 'hono';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app as productionApp } from '../index';
import { clearServicesCache } from '../lib/services';
import type { HonoContext } from '../types';

describe('Account Recovery Security Flow', () => {
  let ctx: TestContext;
  let testEnv: any;
  let tenant: schema.Tenant;
  let user: schema.User;

  const oldPassword = 'OldSecurePassword123!';
  const newPassword = 'NewSecurePassword456!';

  const testApp = new Hono<HonoContext>();

  testApp.use('*', async (c, next) => {
    c.set('services', {
      authService: ctx.authService,
      recoveryTokenService: ctx.recoveryTokenService,
      sessionService: ctx.sessionService,
      passwordService: ctx.passwordService,
      uof: ctx.uow,
      cookieService: {
        setSessionCookie: () => {
          //
        },
        getSessionCookie: () => 'mock-cookie',
        clearSessionCookie: () => {
          //
        },
      },
      clientService: {
        getClientInfo: () => ({ ip: '127.0.0.1', userAgent: 'vitest' }),
      },
    } as any);
    await next();
  });

  testApp.route('/', productionApp);

  beforeAll(async () => {
    ctx = await TestContext.create();
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    await ctx.keyService.generateKey('active');

    tenant = await insertTenant(ctx.db, { id: ctx.tenantId });
    user = await insertUser(ctx.db, tenant.id);

    await insertIdentity(ctx.db, user.id, {
      provider: 'email',
      providerId: user.email,
      passwordHash: await ctx.passwordService.hash(oldPassword),
    });
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('should enforce the one-time-use (atomic burn) constraint on recovery tokens', async () => {
    const token = await ctx.recoveryTokenService.generateToken(user.email, tenant.id);

    const firstRes = await testApp.request(
      '/v1/auth/password/reset',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({ token, newPassword }),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(firstRes, 'SYSTEM.SUCCESS');

    const secondRes = await testApp.request(
      '/v1/auth/password/reset',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({ token, newPassword: 'HackerPassword789!' }),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(secondRes, 'AUTH.INVALID_SESSION');
    expect(secondRes.status).toBe(401);
  });
  it('should revoke all active sessions globally upon a successful password reset', async () => {
    await ctx.sessionService.createSession(user.id, 'Desktop Browser', '1.1.1.1');
    await ctx.sessionService.createSession(user.id, 'Mobile App', '2.2.2.2');

    const sessionsBefore = await ctx.db.query.sessions.findMany({
      where: (s, { eq }) => eq(s.userId, user.id),
    });
    expect(sessionsBefore.length).toBe(2);

    const token = await ctx.recoveryTokenService.generateToken(user.email, tenant.id);

    const resetRes = await testApp.request(
      '/v1/auth/password/reset',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({ token, newPassword: 'FinalSecurePassword!@#' }),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(resetRes, 'SYSTEM.SUCCESS');

    const sessionsAfter = await ctx.db.query.sessions.findMany({
      where: (s, { eq }) => eq(s.userId, user.id),
    });

    expect(sessionsAfter.length).toBe(0);
  });
});
