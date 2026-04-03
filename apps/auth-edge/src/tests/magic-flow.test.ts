/** biome-ignore-all lint/security/noSecrets: TESTING.. */
import { AUTH_CONFIG } from '@axiom/config';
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
import { app } from '../index';
import { ClientService } from '../lib/client.service';
import { CookieService } from '../lib/cookie.service';
import { clearServicesCache } from '../lib/services';
import type { HonoContext } from '../types';

describe('Magic Link Edge Flow', () => {
  let activeCtx: TestContext;
  let testEnv: any;
  let tenant: schema.Tenant;
  let user: schema.User;
  const password = 'CorrectPassword123!';

  const testApp = new Hono<HonoContext>();

  testApp.use('*', async (c, next) => {
    if (activeCtx) {
      c.set('services', {
        authService: activeCtx.authService,
        redisService: activeCtx.redis,
        tokenService: activeCtx.tokenService,
        passwordService: activeCtx.passwordService,
        uof: activeCtx.uow,
        cookieService: new CookieService(),
        clientService: new ClientService(),
        mfaService: activeCtx.mfaService,
        oauthStateService: {} as any,
        stripeService: {} as any,
        entitlementService: {} as any,
        magicLinkService: activeCtx.magicLinkService,
      } as any);
    }
    await next();
  });

  testApp.route('/', app);

  beforeAll(async () => {
    activeCtx = await TestContext.create();
    testEnv = getTestBindings(activeCtx.redisPrefix);
    clearServicesCache();

    await activeCtx.keyService.generateKey('active');

    tenant = await insertTenant(activeCtx.db, { id: activeCtx.tenantId });
    user = await insertUser(activeCtx.db, tenant.id);
    await insertIdentity(activeCtx.db, user.id, {
      passwordHash: await activeCtx.passwordService.hash(password),
    });
  });

  afterAll(async () => {
    if (activeCtx) {
      await activeCtx.teardown();
    }
  });

  it('should return success code for login request to protect against user enumeration', async () => {
    const res = await testApp.request(
      '/v1/auth/magic/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({ email: user.email, password }),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.MAGIC_LINK_SENT');
  });

  it('should return success even if the email does not exist in the tenant', async () => {
    const res = await testApp.request(
      '/v1/auth/magic/login',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({ email: 'non-existent@axiom.com', password }),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.MAGIC_LINK_SENT');
  });

  it('should set secure session cookies and return access token upon valid verification', async () => {
    const token = await activeCtx.magicLinkService.createToken(user.email, tenant.id);

    const res = await testApp.request(
      `/v1/auth/magic/verify?t=${token}`,
      {
        method: 'GET',
        headers: getAuthHeaders(tenant.id),
      },
      testEnv,
      mockExecutionContext as any,
    );

    expect(res.status).toBe(200);

    const setCookie = res.headers.get('set-cookie');
    expect(setCookie).toBeDefined();
    expect(setCookie).toContain(AUTH_CONFIG.COOKIE_NAME);
    expect(setCookie).toContain('HttpOnly');

    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.code).toBe('LOGIN_SUCCESS');
    expect(body.data.accessToken).toBeDefined();
    expect(body.data.user.email).toBe(user.email);
  });

  it('should reject verification attempts with an invalid token', async () => {
    const res = await testApp.request(
      '/v1/auth/magic/verify?t=invalid-hex-token-sequence',
      {
        method: 'GET',
        headers: getAuthHeaders(tenant.id),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.INVALID_SESSION');
  });

  it('should reject verification if the token is missing from the query string', async () => {
    const res = await testApp.request(
      '/v1/auth/magic/verify',
      {
        method: 'GET',
        headers: getAuthHeaders(tenant.id),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.INVALID_SESSION');
  });
});
