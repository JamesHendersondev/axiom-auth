/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { AUTH_CONFIG } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant } from '@axiom/database';
import {
  assertApiResponse,
  extractRefreshCookie,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';

let testEnv = getTestBindings();

vi.mock('@axiom/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@axiom/utils')>();
  return {
    ...actual,
    isPasswordPwned: vi.fn().mockResolvedValue(false),
  };
});

const createTestCredentials = () => ({
  email: `bob-${crypto.randomUUID()}@example.com`,
  password: 'Password1234!',
});

const registerUser = async (email: string, password: string, name: string, tenantId: string) => {
  const res = await app.request(
    '/v1/auth/register',
    {
      method: 'POST',
      headers: getAuthHeaders(tenantId),
      body: JSON.stringify({ email, password, name }),
    },
    testEnv,
    mockExecutionContext as any,
  );

  return await assertApiResponse(res, 'AUTH.REGISTER_SUCCESS');
};

const loginUser = async (email: string, password: string, tenantId: string) => {
  const res = await app.request(
    '/v1/auth/login',
    {
      method: 'POST',
      headers: getAuthHeaders(tenantId),
      body: JSON.stringify({ email, password }),
    },
    testEnv,
    mockExecutionContext as any,
  );

  return await assertApiResponse<{
    user: { email: string; tenantId: string };
    accessToken: string;
  }>(res, 'AUTH.LOGIN_SUCCESS');
};

const validateCookieHeaders = (setCookie?: string | null) => {
  expect(setCookie).toBeTruthy();
  expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
  expect(setCookie).toContain('HttpOnly');
};

const validateUserData = (loginRes: any, email: string, tenantId: string) => {
  expect(loginRes.data.user.tenantId).toBe(tenantId);
  expect(loginRes.data.user.email).toBe(email);
};

const refreshToken = async (cookiePair: string, tenantId: string) => {
  const res = await app.request(
    '/v1/auth/refresh',
    {
      method: 'POST',
      headers: {
        ...getAuthHeaders(tenantId),
        Cookie: cookiePair,
      },
    },
    testEnv,
    mockExecutionContext as any,
  );

  return await assertApiResponse<{ accessToken: string }>(res, 'AUTH.REFRESH_SUCCESS');
};

describe('Authentication Flow Integration', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();
    await ctx.keyService.generateKey('active');
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('should enforce tenant isolation for same email', async () => {
    const tenantA = await insertTenant(ctx.db);
    const tenantB = await insertTenant(ctx.db);

    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password123!';

    await registerUser(email, password, 'Bob A', tenantA.id);
    await registerUser(email, password, 'Bob B', tenantB.id);

    const loginRes = await loginUser(email, password, tenantA.id);

    validateUserData(loginRes, email, tenantA.id);
  }, 30000);
});

describe('Session Management & Token Rotation', () => {
  let ctx: TestContext;
  let tenantA: any;
  let sharedUser: { email: string; password: string };

  beforeAll(async () => {
    ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();
    await ctx.keyService.generateKey('active');
    tenantA = await insertTenant(ctx.db);

    sharedUser = createTestCredentials();
    await registerUser(sharedUser.email, sharedUser.password, 'Test User', tenantA.id);
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('should issue a refresh cookie on successful login', async () => {
    const loginRes = await loginUser(sharedUser.email, sharedUser.password, tenantA.id);
    validateCookieHeaders(loginRes.headers['set-cookie']);
    validateUserData(loginRes, sharedUser.email, tenantA.id);
  });

  it('should rotate tokens on refresh', async () => {
    const loginRes = await loginUser(sharedUser.email, sharedUser.password, tenantA.id);
    const cookiePair = extractRefreshCookie(loginRes.headers);
    const res = await refreshToken(cookiePair!, tenantA.id);

    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.accessToken).toBeDefined();
    }
  });

  it('should prevent replay attacks (Token Rotation check)', async () => {
    const loginRes = await loginUser(sharedUser.email, sharedUser.password, tenantA.id);
    const cookiePair = extractRefreshCookie(loginRes.headers);

    await refreshToken(cookiePair!, tenantA.id);

    const resAgain = await app.request(
      '/v1/auth/refresh',
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(tenantA.id),
          Cookie: cookiePair!,
        },
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(resAgain, 'AUTH.INVALID_SESSION');
  });

  it('should clear cookie and revoke session on logout', async () => {
    const loginRes = await loginUser(sharedUser.email, sharedUser.password, tenantA.id);
    const cookiePair = extractRefreshCookie(loginRes.headers);

    const logOutRes = await app.request(
      '/v1/auth/logout',
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(tenantA.id),
          Cookie: cookiePair!,
        },
      },
      testEnv,
      mockExecutionContext as any,
    );

    const setCookieLogout = logOutRes.headers.get('set-cookie');
    expect(setCookieLogout).toBeTruthy();
    expect(setCookieLogout).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookieLogout).toContain('Max-Age=0');
    await assertApiResponse(logOutRes, 'AUTH.LOGOUT_SUCCESS');
  });
});
