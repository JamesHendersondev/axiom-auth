/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import { KeyRepository } from '@axiom/database';
import { env } from '@axiom/utils';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '@/index';
import type { AppBindings } from '@/types';

const mockHandler = vi.fn().mockImplementation(() => {
  throw new Error('Boom');
});

describe('edge Redis testing', async () => {
  const filePrefix = crypto.randomUUID();

  const testEnv: AppBindings = {
    APP_ENV: 'test',
    DATABASE_URL: env.DATABASE_URL,
    EDGE_REDIS_URL: env.EDGE_REDIS_URL,
    EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
    AUTH_PEPPER: 'test-pepper-secret-value-123456',
    ALLOWED_ORIGINS: 'http://localhost:3000/',
  };

  const client = new Redis({
    url: testEnv.EDGE_REDIS_URL,
    token: testEnv.EDGE_REDIS_TOKEN,
  });

  const adapter = new UpstashAdapter(client);
  const clientService = new RedisService(adapter, filePrefix);

  const repo = new KeyRepository(drizzle(postgres(testEnv.DATABASE_URL)));
  const keyService = new KeyService(repo, clientService);

  beforeAll(async () => {
    app.get('/boom', mockHandler);
  });

  beforeEach(async () => {
    mockHandler.mockClear();
  });

  it('should return valid JWKS', async () => {
    await keyService.generateKey('active');
    const res = await app.request('/.well-known/jwks.json', {}, testEnv);

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/application\/json/);

    const body = (await res.json()) as { keys: unknown[] };

    expect(body.keys.length).toBeGreaterThan(0);
  });

  it('should rate limit after 10 requests', async () => {
    const uniqueIp = `10.0.0.${crypto.randomUUID().slice(0, 8)}`;

    for (let i = 1; i <= 10; i++) {
      const res = await app.request(
        '/v1/health',
        {
          headers: { 'CF-Connecting-IP': uniqueIp },
        },
        testEnv,
      );
      expect(res.status).toBe(200);
    }

    const res = await app.request(
      '/v1/health',
      {
        headers: { 'CF-Connecting-IP': uniqueIp },
      },
      testEnv,
    );
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBeDefined();
  });

  it('should propagate trace ID', async () => {
    const res = await app.request(
      '/v1/health',
      {
        headers: {
          'X-Request-Id': 'my-custom-trace-id',
        },
      },
      testEnv,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('X-Trace-Id')).toBe('my-custom-trace-id');
  });
  it('Health Check', async () => {
    const res = await app.request('/v1/health', {}, testEnv);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok', env: 'test' });
  });

  it('Global Error Handler', async () => {
    const res = await app.request('/boom', {}, testEnv);
    expect(mockHandler).toHaveBeenCalled();
    expect(res.status).toBe(500);
    const body = (await res.json()) as any;
    expect(body.error).toBe('Error');
    expect(body.message).toBe('Boom');
    expect(body.traceId).toBeDefined();
  });
});
