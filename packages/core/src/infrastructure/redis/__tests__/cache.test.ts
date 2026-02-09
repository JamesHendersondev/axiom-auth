import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestContext } from '../../../testing/test-context';
import { Cacheable } from '../decorators/cache.decorator';
import type { RedisService } from '../services/redis.service';

let ctx: TestContext;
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

describe('Redis Cache Testing', () => {
  beforeAll(async () => {
    ctx = await TestContext.create();
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('Test Cache Stampede Prevention', async () => {
    const service = new TestService(ctx.redis);

    const promises = Array.from({ length: 10 }, () => service.getData('123'));
    const results = await Promise.all(promises);
    expect(results).toEqual(Array(10).fill('data-for-id-123'));
    expect(callCount).toEqual(1);
  });
});
