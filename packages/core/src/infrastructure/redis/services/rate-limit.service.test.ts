import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestContext } from '../../../testing/test-context';
import { RateLimitService } from './rate-limit.service';

describe('RateLimitService Granular Logic', () => {
  let ctx: TestContext;
  let service: RateLimitService;

  beforeEach(async () => {
    ctx = await TestContext.create();
    service = new RateLimitService(ctx.redis);
  });

  afterEach(async () => {
    vi.useRealTimers();
    await ctx.teardown();
  });

  it('should allow requests within the limit', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 5;
    const windowMs = 60000;

    for (let i = 0; i < limit; i++) {
      const result = await service.checkLimit(key, limit, windowMs);
      expect(result).toBe(true);
    }
  });

  it('should block requests exceeding the limit', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 2;
    const windowMs = 60000;

    await service.checkLimit(key, limit, windowMs);
    await service.checkLimit(key, limit, windowMs);

    const blocked = await service.checkLimit(key, limit, windowMs);
    expect(blocked).toBe(false);
  });

  it('should slide the window and allow new requests after expiry', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 1;
    const windowMs = 500;

    expect(await service.checkLimit(key, limit, windowMs)).toBe(true);
    expect(await service.checkLimit(key, limit, windowMs)).toBe(false);

    vi.advanceTimersByTime(501);

    expect(await service.checkLimit(key, limit, windowMs)).toBe(true);
    vi.useRealTimers();
  });

  it('should isolate limits between different keys', async () => {
    const keyA = 'user-1';
    const keyB = 'user-2';
    const limit = 1;
    const windowMs = 60000;

    expect(await service.checkLimit(keyA, limit, windowMs)).toBe(true);
    expect(await service.checkLimit(keyB, limit, windowMs)).toBe(true);

    expect(await service.checkLimit(keyA, limit, windowMs)).toBe(false);
    expect(await service.checkLimit(keyB, limit, windowMs)).toBe(false);
  });

  it('should handle high-concurrency bursts atomically', async () => {
    const key = `test-limit-${crypto.randomUUID()}`;
    const limit = 10;
    const windowMs = 60000;

    const requests = Array.from({ length: 15 }, () => service.checkLimit(key, limit, windowMs));

    const results = await Promise.all(requests);
    const allowed = results.filter((r) => r === true).length;
    const blocked = results.filter((r) => r === false).length;

    expect(allowed).toBe(limit);
    expect(blocked).toBe(5);
  });
});
