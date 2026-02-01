import { env } from '@axiom/utils';
import { config } from 'dotenv';
import Redis from 'ioredis';
import { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach } from 'vitest';

config({ path: '.env.test' });

let pgPool: Pool;
let redis: Redis;

beforeAll(async () => {
  pgPool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  redis = new Redis(env.REDIS_URL as string);

  await pgPool.query('SELECT 1');
  await redis.ping();

  // biome-ignore lint/suspicious/noConsole: Allowed for test setup logging
  console.log('Database connections established');
});

beforeEach(async () => {
  await pgPool.query(`
    DO $$ DECLARE
      r RECORD;
    BEGIN
      FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
      END LOOP;
    END $$;
  `);

  await redis.flushall();
});

afterAll(async () => {
  if (pgPool) {
    await pgPool.end();
  }

  if (redis) {
    await redis.quit();
  }

  // biome-ignore lint/suspicious/noConsole: Allowed for test setup logging
  console.log('Database connections closed');
});
