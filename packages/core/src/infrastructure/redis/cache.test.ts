import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { IoRedisAdapter } from '@/infrastructure/redis/adapters/ioredis.adapter';
import { Cacheable } from '@/infrastructure/redis/decorators/cache.decorator';
import { RedisService } from '@/infrastructure/redis/services/redis.service';

let redisClient: Redis;
let redisService: RedisService;

beforeAll(() => {
  redisClient = new Redis(env.REDIS_URL);
  redisService = new RedisService(new IoRedisAdapter(redisClient));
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
