import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestRedis } from '../../../testing';
import { RateLimitService } from './rate-limit.service';
import type { RedisService } from './redis.service';

describe('RateLimitService Lua Logic', () => {
  let rateLimitService: RateLimitService;
  let redis: RedisService;

  beforeAll(() => {
    redis = createTestRedis();
    rateLimitService = new RateLimitService(redis);
  });

  afterAll(async () => {
    await redis.quit();
  });

  it('should slide the window correctly', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 2;
    const windowMs = 1000;

    expect(await rateLimitService.checkLimit(key, limit, windowMs)).toBe(true);
    expect(await rateLimitService.checkLimit(key, limit, windowMs)).toBe(true);
    expect(await rateLimitService.checkLimit(key, limit, windowMs)).toBe(false);

    await new Promise((resolve) => setTimeout(resolve, 1100));

    expect(await rateLimitService.checkLimit(key, limit, windowMs)).toBe(true);
  });
});
