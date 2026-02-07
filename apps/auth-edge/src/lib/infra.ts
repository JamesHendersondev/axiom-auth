/** biome-ignore-all lint/style/useNamingConvention: we can't make changes because those are came from postgres package. */

import * as schema from '@axiom/database';
import { Redis } from '@upstash/redis';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { Context } from 'hono';
import postgres from 'postgres';
import type { HonoContext } from '@/types';

export type DatabaseConnection = PostgresJsDatabase<typeof schema>;

export interface RedisConfig {
  url: string;
  token: string;
}

export interface Connections {
  redis: Redis;
  db: DatabaseConnection;
}

let dbInstance: DatabaseConnection | null = null;
let redisInstance: Redis | null = null;

export const getDb = (
  url: string,
  options?: postgres.Options<Record<string, never>>,
): DatabaseConnection => {
  if (!dbInstance) {
    const client = postgres(url, {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      ...options,
    });
    dbInstance = drizzle(client, { schema });
  }

  return dbInstance;
};

export const getRedis = (url: string, token: string): Redis => {
  if (!redisInstance) {
    redisInstance = new Redis({
      url,
      token,
      retry: {
        retries: 3,
        backoff: (retryCount) => Math.min(1000 * 2 ** retryCount, 3000),
      },
    });
  }

  return redisInstance;
};

export const getConnections = (databaseUrl: string, redis: RedisConfig): Connections => {
  return {
    db: getDb(databaseUrl),
    redis: getRedis(redis.url, redis.token),
  };
};

export const closeConnections = async (): Promise<void> => {
  const promises: Promise<void>[] = [];

  if (dbInstance) {
    dbInstance = null;
  }

  if (redisInstance) {
    redisInstance = null;
  }

  await Promise.all(promises);
};

export const getConnectionsFromEnv = (c: Context<HonoContext>): Connections => {
  const databaseUrl = c.env.DATABASE_URL;
  const redisUrl = c.env.EDGE_REDIS_URL;
  const redisToken = c.env.EDGE_REDIS_TOKEN;

  if (!databaseUrl || !redisUrl || !redisToken) {
    throw new Error('Missing required environment variables');
  }

  return getConnections(databaseUrl, {
    url: redisUrl,
    token: redisToken,
  });
};
