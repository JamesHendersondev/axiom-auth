import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { IoRedisAdapter } from './infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from './infrastructure/redis/services/redis.service';

let sharedRedis: Redis | null = null;

export const getSharedRedis = () => {
  if (!sharedRedis) {
    sharedRedis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 3 });
  }
  return sharedRedis;
};

export const createTestRedis = () => {
  const adapter = new IoRedisAdapter(getSharedRedis());
  const prefix = `test-${crypto.randomUUID()}`;
  return new RedisService(adapter, prefix);
};
