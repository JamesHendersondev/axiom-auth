import { close, connect } from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeAll, vi } from 'vitest';

beforeAll(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ),
  );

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

  vi.stubGlobal(
    'ExecutionContext',
    class {
      waitUntil(promise: Promise<unknown>) {
        return promise;
      }
      passThroughOnException() {
        // Method required by Cloudflare type, intentionally empty for stub
      }
    },
  );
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
