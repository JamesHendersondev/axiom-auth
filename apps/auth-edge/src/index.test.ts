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
  it('Health Check', async () => {
    const mockEnv: AppBindings = {
      APP_ENV: 'test',
      DATABASE_URL: 'test',
      EDGE_REDIS_URL: 'test',
      EDGE_REDIS_TOKEN: 'test',
    };

    const res = await app.request('/health', {}, mockEnv);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok', env: 'test' });
  });
});
