import { env } from '@axiom/utils';
import { config } from 'dotenv';
import Redis from 'ioredis';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

config({ path: '.env.test' });

let pgPool: Pool;
let redis: Redis;

beforeAll(async () => {
  pgPool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  redis = new Redis(env.REDIS_URL as string);
});

afterAll(async () => {
  await pgPool.end();
  await redis.quit();
});

describe('Test Infrastructure Isolation', () => {
  test('Should write to DB', async () => {
    await pgPool.query('CREATE TABLE IF NOT EXISTS test_check (id text)');

    const testId = 'test-value-123';
    await pgPool.query('INSERT INTO test_check (id) VALUES ($1)', [testId]);

    const result = await pgPool.query('SELECT id FROM test_check WHERE id = $1', [testId]);

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].id).toBe(testId);

    await pgPool.query('DROP TABLE test_check');
  });

  test('Should write to Redis', async () => {
    const testKey = 'test-key';
    const testValue = 'test-value-456';

    await redis.set(testKey, testValue);

    const result = await redis.get(testKey);

    expect(result).toBe(testValue);
  });
});
