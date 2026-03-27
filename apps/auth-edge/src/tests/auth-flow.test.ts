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
} from '@axiom/utils/testing';
import { describe, expect, it, vi } from 'vitest';
import app from '../index';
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

const registerAndLogin = async (tenantId: string, name = 'Bob B') => {
  const { email, password } = createTestCredentials();

  await registerUser(email, password, name, tenantId);

  const loginRes = await loginUser(email, password, tenantId);
  const cookiePair = extractRefreshCookie(loginRes.headers);

  validateCookieHeaders(loginRes.headers['set-cookie']);
  validateUserData(loginRes, email, tenantId);

  return {
    email,
    password,
    loginRes,
    cookiePair,
  };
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
  );

  return await assertApiResponse<{ accessToken: string }>(res, 'AUTH.REFRESH_SUCCESS');
};

describe('Authentication Flow Integration', () => {
  it('should enforce tenant isolation for same email', async () => {
    const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    const tenantA = await insertTenant(ctx.db);
    const tenantB = await insertTenant(ctx.db);

    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password123!';

    await registerUser(email, password, 'Bob A', tenantA.id);
    await registerUser(email, password, 'Bob B', tenantB.id);

    await ctx.keyService.generateKey('active');

    const loginRes = await loginUser(email, password, tenantA.id);

    validateUserData(loginRes, email, tenantA.id);

    await ctx.teardown();
  });
});

describe('Session Management & Token Rotation', async () => {
  const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
  testEnv = getTestBindings(ctx.redisPrefix);
  clearServicesCache();

  const tenantA = await insertTenant(ctx.db);

  it('should issue a refresh cookie on successful login', async () => {
    await registerAndLogin(tenantA.id);
  });

  it('should rotate tokens on refresh', async () => {
    const { cookiePair } = await registerAndLogin(tenantA.id);
    const res = await refreshToken(cookiePair!, tenantA.id);

    if (res.success) {
      expect(res.data.accessToken).toBeDefined();
    } else {
      throw new Error('Refresh failed');
    }
  });

  it('should prevent replay attacks (Token Rotation check)', async () => {
    const { cookiePair } = await registerAndLogin(tenantA.id);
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
    );

    await assertApiResponse(resAgain, 'AUTH.INVALID_SESSION');
  });

  it('should clear cookie and revoke session on logout', async () => {
    await ctx.keyService.generateKey('active');
    const { cookiePair } = await registerAndLogin(tenantA.id);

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
    );

    const setCookieLogout = logOutRes.headers.get('set-cookie');
    expect(setCookieLogout).toBeTruthy();
    expect(setCookieLogout).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookieLogout).toContain('Max-Age=0');
    await assertApiResponse(logOutRes, 'AUTH.LOGOUT_SUCCESS');
  });
});
