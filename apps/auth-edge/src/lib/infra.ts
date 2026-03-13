import { Redis } from '@upstash/redis';
import type { Context } from 'hono';
import type { HonoContext } from '@/types';

export interface Connections {
  redis: Redis;
}

let redisInstance: Redis | null = null;

export const getConnectionsFromEnv = (c: Context<HonoContext>): Connections => {
  const redisUrl = c.env.EDGE_REDIS_URL;
  const redisToken = c.env.EDGE_REDIS_TOKEN;

  if (!redisUrl || !redisToken) {
    throw new Error('Missing required Redis environment variables');
  }

  if (!redisInstance) {
    redisInstance = new Redis({
      url: redisUrl,
      token: redisToken,
      retry: {
        retries: 3,
        backoff: (retryCount) => Math.min(1000 * 2 ** retryCount, 3000),
      },
    });
  }
  return {
    redis: redisInstance,
  };
};
