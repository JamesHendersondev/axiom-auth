import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { IoRedisAdapter } from './infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from './infrastructure/redis/services/redis.service';

export const createTestRedis = () => {
  const client = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(client);
  const prefix = `test-${crypto.randomUUID()}`;
  return new RedisService(adapter, prefix);
};
