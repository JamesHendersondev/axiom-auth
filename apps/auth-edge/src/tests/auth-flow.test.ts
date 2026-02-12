/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */

import { TestContext } from '@axiom/core';
import { insertTenant } from '@axiom/database';
import { env } from '@axiom/utils';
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
    expect(setCookie).toContain('__Host-refresh_token=');
    expect(loginRes.status).toBe(200);

    const body = (await loginRes.json()) as any;
    expect(body.data.user.tenantId).toBe(tenantA.id);
    expect(body.data.user.email).toBe(email);
  });
});
