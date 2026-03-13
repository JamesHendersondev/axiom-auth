import { close, connect, sql } from '@axiom/database';
import { env } from '@axiom/utils/env';
import { loadEnv } from '@axiom/utils/env-loader';
import Redis from 'ioredis';

loadEnv({ env: 'test' });

const setup = async () => {
  const dbUrl = env.DATABASE_URL;
  const redisUrl = env.REDIS_URL;

  if (!dbUrl || !redisUrl) {
    throw new Error('DATABASE_URL or REDIS_URL missing in .env.test');
  }

  const db = connect(dbUrl);
  const redis = new Redis(redisUrl);

  try {
    await redis.ping();

    await db.execute(sql`
      DO $$ DECLARE
        r RECORD;
      BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
          EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
      END $$;
    `);

    await redis.flushall();
  } finally {
    await redis.quit();
    await close();
  }
};

export default setup;
