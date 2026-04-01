/** biome-ignore-all lint/security/noSecrets: TESTING.. */
import { AUTH_CONFIG } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertIdentity, insertTenant, insertUser, type schema } from '@axiom/database';
import { assertApiResponse, getAuthHeaders, getTestBindings } from '@axiom/utils/testing';
import { Hono } from 'hono';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import app from '../index';
import { ClientService } from '../lib/client.service';
import { CookieService } from '../lib/cookie.service';
import { clearServicesCache } from '../lib/services';
import type { HonoContext } from '../types';

describe('Magic Link Edge Flow', () => {
  let activeCtx: TestContext | null = null;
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

  beforeEach(async () => {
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

  afterEach(async () => {
    if (activeCtx) {
      await activeCtx.teardown();
      activeCtx = null;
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
    );

    await assertApiResponse(res, 'AUTH.MAGIC_LINK_SENT');
  });
});
