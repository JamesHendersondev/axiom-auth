/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing */
import {
  AuthService,
  createTestRedis,
  KeyService,
  PasswordService,
  TokenService,
} from '@axiom/core';
import * as schema from '@axiom/database';
import { UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { closeConnections } from '../lib/infra';

let testRedisService: any = null;

vi.mock('@/lib/services', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@/lib/services')>();
  return {
    ...mod,
    createServices: (connections: any, config: any) => {
      if (!testRedisService) testRedisService = createTestRedis();
      const uof = new UnitOfWork(connections.db, config.tenantId);
      const passwordService = new PasswordService(config.authPepper);
      const keyRepo = new schema.KeyRepository(connections.db);
      const keyService = new KeyService(keyRepo, testRedisService);
      const tokenService = new TokenService(keyService);
      return {
        authService: new AuthService(uof, passwordService, tokenService),
        redisService: testRedisService,
        tokenService,
        passwordService,
        uof,
      };
    },
  };
});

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
  const sql = postgres(testEnv.DATABASE_URL);
  const db = drizzle(sql, { schema });
  const [tenant] = await db.insert(schema.tenants).values({ name, slug }).returning();
  await sql.end();
  return tenant;
};

describe('Authentication Flow Integration', () => {
  afterAll(async () => {
    if (testRedisService) await testRedisService.quit();
    await closeConnections();
  });

  it('should enforce tenant isolation for same email', async () => {
    const tenantA = await createTestTenant('Acme Corp', `acme-${crypto.randomUUID()}`);
    const tenantB = await createTestTenant('Beta Inc', `beta-${crypto.randomUUID()}`);
    const email = `bob-${crypto.randomUUID()}@example.com`;
    const passwordA = 'Password123!';

    const regResA = await app.request(
      '/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password: passwordA, name: 'Bob A' }),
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
        body: JSON.stringify({
          email,
          password: 'DifferentPassword123!',
          name: 'Bob B',
        }),
      },
      testEnv,
    );
    expect(regResB.status).toBe(201);

    if (!testRedisService) testRedisService = createTestRedis();
    const keyService = new KeyService(
      new schema.KeyRepository(drizzle(postgres(testEnv.DATABASE_URL))),
      testRedisService,
    );
    await keyService.generateKey('active');

    const loginRes = await app.request(
      '/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': tenantA.id,
        },
        body: JSON.stringify({ email, password: passwordA }),
      },
      testEnv,
    );
    expect(loginRes.status).toBe(200);
    const body = (await loginRes.json()) as any;
    expect(body.data.user.email).toBe(email);
  });
});
