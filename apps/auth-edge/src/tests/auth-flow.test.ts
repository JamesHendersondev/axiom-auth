/** biome-ignore-all lint/style/useNamingConvention: These are ENV */

import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import * as schema from '@axiom/database';
import { env } from '@axiom/utils';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { describe, expect, it } from 'vitest';
import app from '../index';
import type { AppBindings } from '../types';

const testEnv: AppBindings = {
  APP_ENV: 'test',
  DATABASE_URL: env.DATABASE_URL,
  EDGE_REDIS_URL: env.EDGE_REDIS_URL,
  EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
  AUTH_PEPPER: 'test-pepper-secret-value-123456',
  ALLOWED_ORIGINS: 'http://localhost:3000/',
};

const createTestTenant = async (name: string, slug: string) => {
  const client = postgres(testEnv.DATABASE_URL);
  const db = drizzle(postgres(testEnv.DATABASE_URL), { schema });

  const [tenant] = await db
    .insert(schema.tenants)
    .values({
      name,
      slug,
    })
    .returning();

  await client.end();
  return tenant;
};

describe('Authentication Flow Integration', () => {
  const filePrefix = crypto.randomUUID();
  const client = new Redis({
    url: testEnv.EDGE_REDIS_URL,
    token: testEnv.EDGE_REDIS_TOKEN,
  });

  const adapter = new UpstashAdapter(client);
  const clientService = new RedisService(adapter, filePrefix);
  const repo = new schema.KeyRepository(drizzle(postgres(testEnv.DATABASE_URL)));
  const keyService = new KeyService(repo, clientService);

  it('should enforce tenant isolation for same email', async () => {
    const tenantA = await createTestTenant('Acme Corp', `acme-${crypto.randomUUID()}`);
    const tenantB = await createTestTenant('Beta Inc', `beta-${crypto.randomUUID()}`);

    const email = `bob-${crypto.randomUUID()}@example.com`;
    // biome-ignore lint/security/noSecrets: It's okay for testing.
    const passwordA = 'Password123!';
    const passwordB = 'Secret456!';

    const regResA = await app.request(
      '/v1/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({
          email,
          password: passwordA,
          name: 'Bob A',
        }),
      },
      testEnv,
    );
    expect(regResA.status).toBe(201);
    const userA = (await regResA.json()) as {
      id: string;
      email: string;
      [key: string]: any;
    };

    expect(userA).toHaveProperty('id');
    expect(userA).toHaveProperty('email', email);

    const regResB = await app.request(
      '/v1/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantB.id,
        },
        body: JSON.stringify({
          email,
          password: passwordB,
          name: 'Bob B',
        }),
      },
      testEnv,
    );

    expect(regResB.status).toBe(201);

    const failLoginRes = await app.request(
      '/v1/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({
          email,
          password: passwordB,
        }),
      },
      testEnv,
    );
    expect(failLoginRes.status).toBe(401);

    await keyService.generateKey('active');

    const successLoginRes = await app.request(
      '/v1/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({
          email,
          password: passwordA,
        }),
      },
      testEnv,
    );

    expect(successLoginRes.status).toBe(200);

    const body = (await successLoginRes.json()) as {
      user: { id: string };
      error?: string;
    };
    expect(body).toHaveProperty('accessToken');
    expect(body).toHaveProperty('user');

    expect(body.user.id).toBe(userA.id);
  });

  it('should reject invalid email formats', async () => {
    const tenant = await createTestTenant('Validation Corp', `val-${crypto.randomUUID()}`);

    const res = await app.request(
      '/v1/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenant.id,
        },
        body: JSON.stringify({
          email: 'not-an-email',
          password: 'password123',
        }),
      },
      testEnv,
    );

    expect(res.status).toBe(400);
    const body = (await res.json()) as { user: { id: string }; error?: string };

    expect(body.error).toBe('ApiError');
  });
});
