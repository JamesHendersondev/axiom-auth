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
describe('Authentication Flow Integration', () => {
  it('should enforce tenant isolation for same email', async () => {
    const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);

    const tenantA = await insertTenant(ctx.db);
    const tenantB = await insertTenant(ctx.db);

    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password123!';

    const regResA = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password, name: 'Bob A' }),
      },
      testEnv,
    );
    expect(regResA.status).toBe(201);

    const regResB = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantB.id,
        },
        body: JSON.stringify({ email, password, name: 'Bob B' }),
      },
      testEnv,
    );
    expect(regResB.status).toBe(201);

    await ctx.keyService.generateKey('active');

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password }),
      },
      testEnv,
    );

    expect(loginRes.status).toBe(200);
    const body = (await loginRes.json()) as any;
    expect(body.data.user.tenantId).toBe(tenantA.id);
    expect(body.data.user.email).toBe(email);

    await ctx.teardown();
  });
});

describe('Session Management & Token Rotation', async () => {
  const ctx = await TestContext.create(undefined, testEnv.AUTH_PEPPER);
  const tenantA = await insertTenant(ctx.db);

  it('should issue a refresh cookie on successful login', async () => {
    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password1234!';

    const regResA = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password, name: 'Bob B' }),
      },
      testEnv,
    );
    expect(regResA.status).toBe(201);

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password }),
      },
      testEnv,
    );

    const setCookie = loginRes.headers.get('set-cookie');

    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookie).toContain('HttpOnly');

    const body = (await loginRes.json()) as any;
    expect(body.data.user.tenantId).toBe(tenantA.id);
    expect(body.data.user.email).toBe(email);
  });

  it('should rotate tokens on refresh', async () => {
    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password1234!';

    const regResA = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password, name: 'Bob B' }),
      },
      testEnv,
    );
    expect(regResA.status).toBe(201);

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password }),
      },
      testEnv,
    );

    const setCookie = loginRes.headers.get('set-cookie');

    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookie).toContain('HttpOnly');

    const body = (await loginRes.json()) as any;
    expect(body.data.user.tenantId).toBe(tenantA.id);
    expect(body.data.user.email).toBe(email);

    const refreshCookie = setCookie!
      .split(',')
      .find((c) => c.includes(`${AUTH_CONFIG.COOKIE_NAME}=`));

    expect(refreshCookie).toBeTruthy();

    const cookiePair = refreshCookie!.split(';')[0];

    const refreshRes = await app.request(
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
    expect(refreshRes.status).toBe(200);
    const res = (await assertApiResponse(refreshRes, 'AUTH.REFRESH_SUCCESS')) as any;
    expect(res.data.accessToken).toBeDefined();
  });

  it('should prevent replay attacks (Token Rotation check)', async () => {
    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password1234!';

    const regResA = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password, name: 'Bob B' }),
      },
      testEnv,
    );
    expect(regResA.status).toBe(201);

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password }),
      },
      testEnv,
    );

    const setCookie = loginRes.headers.get('set-cookie');

    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookie).toContain('HttpOnly');

    const body = (await loginRes.json()) as any;
    expect(body.data.user.tenantId).toBe(tenantA.id);
    expect(body.data.user.email).toBe(email);

    const refreshCookie = setCookie!
      .split(',')
      .find((c) => c.includes(`${AUTH_CONFIG.COOKIE_NAME}=`));

    expect(refreshCookie).toBeTruthy();

    const cookiePair = refreshCookie!.split(';')[0];

    const refreshRes = await app.request(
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
    expect(refreshRes.status).toBe(200);
    const res = (await assertApiResponse(refreshRes, 'AUTH.REFRESH_SUCCESS')) as any;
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
    const email = `bob-${crypto.randomUUID()}@example.com`;
    const password = 'Password1234!';

    const regResA = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password, name: 'Bob B' }),
      },
      testEnv,
    );
    expect(regResA.status).toBe(201);

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password }),
      },
      testEnv,
    );

    const setCookie = loginRes.headers.get('set-cookie');

    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=`);
    expect(setCookie).toContain('HttpOnly');

    const body = (await loginRes.json()) as any;
    expect(body.data.user.tenantId).toBe(tenantA.id);
    expect(body.data.user.email).toBe(email);

    const refreshCookie = setCookie!
      .split(',')
      .find((c) => c.includes(`${AUTH_CONFIG.COOKIE_NAME}=`));

    expect(refreshCookie).toBeTruthy();

    const cookiePair = refreshCookie!.split(';')[0];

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
