import { close, connect } from '@axiom/database';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { afterAll, beforeAll } from 'vitest';

let redis: Redis;

beforeAll(async () => {
  connect(env.DATABASE_URL);
  redis = new Redis(env.REDIS_URL as string);
});

afterAll(async () => {
  await Promise.allSettled([close(), redis.quit()]);
});

export { redis };
