import { TestContext } from '../testing/test-context';
import { EmailVerificationService } from './email-verification.service';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { ApiError } from '@axiom/utils';
import { CacheKeys } from '../infrastructure/redis/utils/keys';

describe('EmailVerificationService Concurrency & Atomicity', () => {
  let ctx: TestContext;
  let service: EmailVerificationService;

  beforeEach(async () => {
    ctx = await TestContext.create();
    service = new EmailVerificationService(ctx.redis);
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should guarantee that a token can only be consumed once under high concurrency', async () => {
    const email = 'concurrency@test.com';
    const tenantId = ctx.tenantId;

    const token = await service.generateToken(email, tenantId);

    const attempts = Array.from({ length: 20 }, () => service.verifyAndConsume(token));

    const results = await Promise.allSettled(attempts);

    const successful = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    expect(successful).toHaveLength(1);

    const successResult = successful[0] as PromiseFulfilledResult<any>;
    expect(successResult.value.email).toBe(email);
    expect(successResult.value.tenantId).toBe(tenantId);

    expect(rejected).toHaveLength(19);

    for (const rejection of rejected) {
      const error = (rejection as PromiseRejectedResult).reason;
      expect(error).toBeInstanceOf(ApiError);
      expect(error.code).toBe('INVALID_SESSION');
    }
  });

  it('should expire tokens after the configured TTL', async () => {
    const token = await service.generateToken('ttl@test.com', ctx.tenantId);

    const key = CacheKeys.auth.emailVerification(token);

    const ttl = await ctx.redis.eval("return redis.call('TTL', KEYS[1])", [key], []);

    expect(ttl).toBeGreaterThan(86300);
    expect(ttl).toBeLessThanOrEqual(86400);
  });
});
