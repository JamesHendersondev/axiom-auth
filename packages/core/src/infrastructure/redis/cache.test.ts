import path from 'node:path';
import { env } from '@axiom/utils';
import dotenv from 'dotenv';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Cacheable } from '@/infrastructure/redis/cache.decorator';
import { RedisService } from '@/infrastructure/redis/redis.service';

dotenv.config({ path: path.resolve(__dirname, '../.env.test') });

let redisClient: Redis;
let redisService: RedisService;

beforeAll(() => {
  redisClient = new Redis(env.REDIS_URL!);
  redisService = new RedisService(env.REDIS_URL!, redisClient);
});

afterAll(async () => {
  await redisService.quit();
});

let callCount = 0;

class TestService {
  redis: RedisService;

  constructor(redis: RedisService) {
    this.redis = redis;
  }

  @Cacheable(60)
  async getData(id: string) {
    callCount++;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return `data-for-id-${id}`;
  }
}

describe('Redis Cache Testing', async () => {
  it('Test Cache Stampede Prevention', async () => {
    const service = new TestService(redisService);

    const promises = Array.from({ length: 10 }, () => service.getData('123'));
    const results = await Promise.all(promises);
    expect(results).toEqual(Array(10).fill('data-for-id-123'));
    expect(callCount).toEqual(1);
  });
});
