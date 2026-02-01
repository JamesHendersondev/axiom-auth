/** biome-ignore-all lint/style/useNamingConvention: <sds> */
import { describe, expect, it, vi } from 'vitest';
import app from '@/index';
import type { AppBindings } from '@/types';

const remote = vi.fn();

vi.mock('@upstash/redis', () => ({
  Redis: class {
    eval = remote;
  },
}));

describe('edge Redis testing', async () => {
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
    remote.mockResolvedValue(1);

    const res = await app.request('/v1/anything', {}, mockEnv);

    expect(res.status).toBe(404);
    expect(remote).toHaveBeenCalled();
    expect(remote).toHaveBeenCalledTimes(1);
  });
});
