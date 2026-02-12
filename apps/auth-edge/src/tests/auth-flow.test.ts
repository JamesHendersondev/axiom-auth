/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { AUTH_CONFIG } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant } from '@axiom/database';
import { env } from '@axiom/utils';
import { assertApiResponse } from '@axiom/utils/testing';
import { describe, expect, it } from 'vitest';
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

const createTestCredentials = () => ({
  email: `bob-${crypto.randomUUID()}@example.com`,
  password: 'Password1234!',
});

const registerUser = async (email: string, password: string, name: string, tenantId: string) => {
  const user = await app.request(
    '/v1/auth/register',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Id': tenantId,
      },
      body: JSON.stringify({ email, password, name }),
    },
    testEnv,
  );

  return await assertApiResponse(user, 'AUTH.REGISTER_SUCCESS');
};

const loginUser = async (email: string, password: string, tenantId: string) => {
  const user = await app.request(
    '/v1/auth/login',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Id': tenantId,
      },
      body: JSON.stringify({ email, password }),
    },
    testEnv,
  );

  return await assertApiResponse(user, 'AUTH.LOGIN_SUCCESS');
};

const extractRefreshCookie = (setCookie: string) => {
  const refreshCookie = setCookie.split(',').find((c) => c.includes(`${AUTH_CONFIG.COOKIE_NAME}=`));
  return refreshCookie!.split(';')[0];
};

const validateCookieHeaders = (setCookie: string) => {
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

  const regRes = await registerUser(email, password, name, tenantId);
  expect(regRes.status).toBe(201);

  const loginRes = (await loginUser(email, password, tenantId)) as any;
  const setCookie = loginRes.headers['set-cookie'];

  validateCookieHeaders(setCookie);
  validateUserData(loginRes, email, tenantId);

  return {
    email,
    password,
    loginRes,
    setCookie,
    cookiePair: extractRefreshCookie(setCookie),
  };
};

const refreshToken = async (cookiePair: string, tenantId: string) => {
  const refreshRes = await app.request(
    '/v1/auth/refresh',
    {
      method: 'POST',
      headers: {
        Cookie: cookiePair,
        'X-Tenant-Id': tenantId,
      },
    },
    testEnv,
  );

  if (refreshRes.status === 200) return await assertApiResponse(refreshRes, 'AUTH.REFRESH_SUCCESS');

  return refreshRes;
};

describe('Authentication Flow Integration', () => {
  it('should enforce tenant isolation for same email', async () => {
    const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);

    const tenantA = await insertTenant(ctx.db);
    const tenantB = await insertTenant(ctx.db);

    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password123!';

    const regResA = await registerUser(email, password, 'Bob A', tenantA.id);
    expect(regResA.status).toBe(201);

    const regResB = await registerUser(email, password, 'Bob B', tenantB.id);
    expect(regResB.status).toBe(201);

    await ctx.keyService.generateKey('active');

    const loginRes = (await loginUser(email, password, tenantA.id)) as any;

    expect(loginRes.status).toBe(200);
    validateUserData(loginRes, email, tenantA.id);

    await ctx.teardown();
  });
});

describe('Session Management & Token Rotation', async () => {
  const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
  const tenantA = await insertTenant(ctx.db);

  it('should issue a refresh cookie on successful login', async () => {
    await registerAndLogin(tenantA.id);
  });

  it('should rotate tokens on refresh', async () => {
    const { cookiePair } = await registerAndLogin(tenantA.id);

    const res = (await refreshToken(cookiePair, tenantA.id)) as any;

    expect(res.data.accessToken).toBeDefined();
  });

  it('should prevent replay attacks (Token Rotation check)', async () => {
    const { cookiePair } = await registerAndLogin(tenantA.id);

    const res = (await refreshToken(cookiePair, tenantA.id)) as any;
    expect(res.data.accessToken).toBeDefined();

    const refreshResAgain = await app.request(
      '/v1/auth/refresh',
      {
        method: 'POST',
        headers: {
          Cookie: cookiePair,
          'X-Tenant-Id': tenantA.id,
        },
      },
      testEnv,
    );

    await assertApiResponse(refreshResAgain, 'AUTH.INVALID_SESSION');
  });

  it('should clear cookie and revoke session on logout', async () => {
    await ctx.keyService.generateKey('active');

    const { cookiePair } = await registerAndLogin(tenantA.id);

    const logOut = await app.request(
      '/v1/auth/logout',
      {
        method: 'POST',
        headers: {
          Cookie: cookiePair,
          'X-Tenant-Id': tenantA.id,
        },
      },
      testEnv,
    );

    const setCookieLogout = logOut.headers.get('set-cookie');
    expect(setCookieLogout).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookieLogout).toContain('Max-Age=0');
    expect(logOut.status).toBe(200);
    await assertApiResponse(logOut, 'AUTH.LOGOUT_SUCCESS');
  });
});
