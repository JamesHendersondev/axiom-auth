import crypto from 'node:crypto';
import { logger } from '@axiom/utils';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { Pool } from 'pg';
import { afterAll, beforeAll } from 'vitest';

let pgPool: Pool;
let redis: Redis;
let testId: string;

beforeAll(async () => {
  testId = crypto.randomUUID();
  process.env.TEST_ID = testId;

  pgPool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  redis = new Redis(env.REDIS_URL as string);

  await pgPool.query('SELECT 1');
  await redis.ping();

  logger.info(`Database connections established. Test ID: ${testId}`);
});

afterAll(async () => {
  if (pgPool) {
    await pgPool.end();
  }

  if (redis) {
    await redis.quit();
  }

  logger.info('Database connections closed');
});

export { pgPool, redis, testId };
