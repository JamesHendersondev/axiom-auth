import { logger } from '@axiom/utils';
import { env } from '@axiom/utils/env';
import { loadEnv } from '@axiom/utils/env-loader';
import Redis from 'ioredis';
import { Client } from 'pg';

loadEnv({ env: 'test' });

const setup = async () => {
  logger.info('🔍 Checking Local Test Environment...');

  const dbUrl = env.DATABASE_URL;
  const redisUrl = env.REDIS_URL;

  if (!dbUrl || !redisUrl) {
    throw new Error('❌ Missing DATABASE_URL or REDIS_URL in .env.test');
  }

  if (!dbUrl.includes('test') && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1')) {
    logger.warn('⚠️  WARNING: You are running tests against a non-local database!');
    logger.warn(`   Target: ${dbUrl}`);
  }

  const client = new Client({ connectionString: dbUrl });
  const redis = new Redis(redisUrl);

  try {
    await client.connect();
    await client.query('SELECT 1');
    await redis.ping();
    logger.info('✅ Connected to Test Database and Redis.');

    await client.query(`
      DO $$ DECLARE
        r RECORD;
      BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
          EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
      END $$;
    `);

    await redis.flushall();
    logger.info('🧹 Database tables truncated and Redis flushed.');

    await client.end();
    await redis.quit();
  } catch (error) {
    logger.error('❌ Could not set up Test Database or Redis.');
    logger.error('   Ensure your .env.test is correct and Postgres/Redis are running.');
    throw error;
  }
};

export default setup;
