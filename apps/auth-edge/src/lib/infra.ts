import { Redis } from '@upstash/redis';
import type { Context } from 'hono';
import type { HonoContext } from '@/types';

export interface RedisConfig {
  url: string;
  token: string;
}

export interface Connections {
  redis: Redis;
}

let redisInstance: Redis | null = null;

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

export const getConnectionsFromEnv = (c: Context<HonoContext>): Connections => {
  const redisUrl = c.env.EDGE_REDIS_URL;
  const redisToken = c.env.EDGE_REDIS_TOKEN;

  if (!redisUrl || !redisToken) {
    throw new Error('Missing required Redis environment variables');
  }

  return {
    redis: getRedis(redisUrl, redisToken),
  };
};
