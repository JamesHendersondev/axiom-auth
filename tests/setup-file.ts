import { close, connect } from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeAll, vi } from 'vitest';

beforeAll(() => {
  vi.stubGlobal('caches', {
    default: {
      match: vi.fn().mockResolvedValue(undefined),
      put: vi.fn().mockResolvedValue(undefined),
    },
    open: vi.fn().mockResolvedValue({}),
  });

  vi.stubGlobal('scheduler', {
    wait: vi.fn().mockResolvedValue(undefined),
  });
});

let redis: Redis;

beforeAll(async () => {
  connect(env.DATABASE_URL);
  redis = new Redis(env.REDIS_URL as string);
});

afterAll(async () => {
  await Promise.allSettled([close(), redis.quit()]);
});

export { redis };
