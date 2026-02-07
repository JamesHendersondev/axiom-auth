import * as schema from '@axiom/database';
import { Redis } from '@upstash/redis';

import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

export const getDb = (url: string): PostgresJsDatabase<typeof schema> => {
  return drizzle(postgres(url), { schema });
};

export const getRedis = (url: string, token: string): Redis => {
  const redis = new Redis({
    url,
    token,
  });

  return redis;
};
