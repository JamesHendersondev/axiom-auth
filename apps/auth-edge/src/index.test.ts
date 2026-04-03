/** biome-ignore-all lint/style/useNamingConvention: ENV */

import { createTestRedis, KeyService } from '@axiom/core';
import { drizzle, KeyRepository, postgres } from '@axiom/database';
import { getTestBindings, mockExecutionContext } from '@axiom/utils/testing';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '@/index';
import { clearServicesCache } from '@/lib/services';
import type { AppBindings } from '@/types';

const mockHandler = vi.fn().mockImplementation(() => {
  throw new Error('Boom');
});

describe('edge Redis testing', async () => {
  const prefix = `test-${crypto.randomUUID()}`;
  const testEnv: AppBindings = {
    ...getTestBindings(prefix),
  };

  const clientService = createTestRedis();
  const repo = new KeyRepository(drizzle(postgres(testEnv.DATABASE_URL)));
  const keyService = new KeyService(repo, clientService);

  beforeAll(async () => {
    clearServicesCache();
    app.get('/boom', mockHandler);
  });

  beforeEach(async () => {
    mockHandler.mockClear();
  });

  it('should return valid JWKS', async () => {
    await keyService.generateKey('active');
    const res = await app.request(
      '/.well-known/jwks.json',
      {},
      testEnv,
      mockExecutionContext as any,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.keys.length).toBeGreaterThan(0);
  });

  it('should set strict security headers', async () => {
    const res = await app.request('/v1/health', {}, testEnv, mockExecutionContext as any);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(res.headers.get('Content-Security-Policy')).toContain("default-src 'none'");
  });

  it('should handle CORS correctly', async () => {
    const res = await app.request(
      '/v1/health',
      {
        headers: { Origin: 'http://localhost:3000' },
      },
      testEnv,
      mockExecutionContext as any,
    );
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000');
    expect(res.headers.get('Access-Control-Allow-Credentials')).toBe('true');
  });

  it('should rate limit after 10 requests', async () => {
    const uniqueIp = `172.16.0.${Math.floor(Math.random() * 254)}`;
    const rateLimitEnv = { ...testEnv, APP_ENV: 'production' as const };

    for (let i = 1; i <= 10; i++) {
      const res = await app.request(
        '/v1/health',
        { headers: { 'CF-Connecting-IP': uniqueIp } },
        rateLimitEnv,
        mockExecutionContext as any,
      );
      expect(res.status).toBe(200);
    }

    const res = await app.request(
      '/v1/health',
      { headers: { 'CF-Connecting-IP': uniqueIp } },
      rateLimitEnv,
      mockExecutionContext as any,
    );
    expect(res.status).toBe(429);
  });

  it('should propagate trace ID', async () => {
    const res = await app.request(
      '/v1/health',
      { headers: { 'X-Request-Id': 'my-custom-trace-id' } },
      testEnv,
      mockExecutionContext as any,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Trace-Id')).toBe('my-custom-trace-id');
  });

  it('Health Check', async () => {
    const res = await app.request('/v1/health', {}, testEnv, mockExecutionContext as any);
    expect(res.status).toBe(200);
  });

  it('Global Error Handler', async () => {
    const res = await app.request('/boom', {}, testEnv, mockExecutionContext as any);
    expect(res.status).toBe(500);
    const body = (await res.json()) as any;
    expect(body.error).toBe('Error');
    expect(body.message).toBe('Boom');
  });
});
