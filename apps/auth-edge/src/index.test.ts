/** biome-ignore-all lint/style/useNamingConvention: <sds> */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '@/index';
import type { AppBindings } from '@/types';

const remote = vi.fn();

vi.mock('@upstash/redis', () => ({
  Redis: class {
    eval = remote;
  },
}));

const mockHandler = vi.fn().mockImplementation(() => {
  throw new Error('Boom');
});

describe('edge Redis testing', async () => {
  beforeAll(() => {
    app.get('/boom', mockHandler);
  });

  beforeEach(() => {
    remote.mockResolvedValue(1);
    remote.mockClear();
    mockHandler.mockClear();
  });

  const mockEnv: AppBindings = {
    APP_ENV: 'test',
    DATABASE_URL: 'test',
    EDGE_REDIS_URL: 'test',
    EDGE_REDIS_TOKEN: 'test',
  };

  it('Health Check', async () => {
    const res = await app.request('/health', {}, mockEnv);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok', env: 'test' });
  });

  it('Rate Limiter (Blocked)', async () => {
    remote.mockResolvedValue(0);

    const res = await app.request('/v1/anything', {}, mockEnv);

    const body = (await res.json()) as any;
    expect(body.error).toBe('ApiError');
    expect(body.message).toBe('Too Many Requests');
    expect(body.traceId).toBeDefined();
    expect(remote).toHaveBeenCalled();
    expect(remote).toHaveBeenCalledTimes(1);
  });

  it('Global Error Handler', async () => {
    const res = await app.request('/boom', {}, mockEnv);
    expect(mockHandler).toHaveBeenCalled();
    expect(res.status).toBe(500);
    const body = (await res.json()) as any;
    expect(body.error).toBe('Error');
    expect(body.message).toBe('Boom');
    expect(body.traceId).toBeDefined();
  });
});
