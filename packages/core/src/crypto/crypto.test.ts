import { KeyStatus } from '@axiom/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { TestContext } from '../testing/test-context';

describe('Crypto testing', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
    vi.useRealTimers();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = { userId: 'user_123', role: 'admin' };
    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const token = await ctx.tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await ctx.tokenService.verifyToken(token);
    expect(verified.userId).toBe(payload.userId);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await ctx.keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await ctx.tokenService.signAccessToken(
      { userId: 'alice' },
      { expiresIn: '60d' },
    );

    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    await ctx.keyService.rotateKeys();

    const verified = await ctx.tokenService.verifyToken(aliceToken);
    expect(verified.userId).toBe('alice');
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    const keyA = await ctx.keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await ctx.tokenService.signAccessToken(
      { userId: 'alice' },
      { expiresIn: '100d' },
      keyA.kid,
    );

    const parts = aliceToken.split('.');
    const footerRaw = Buffer.from(parts[3], 'base64url').toString();
    const { kid } = JSON.parse(footerRaw);

    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);

    const keyB = await ctx.keyService.rotateKeys(keyA.kid);

    if (!keyB || typeof keyB === 'boolean') {
      throw new Error('KeyB is not generated');
    }

    const verified = await ctx.tokenService.verifyToken(aliceToken);
    expect(verified.userId).toBe('alice');

    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);

    const keyC = await ctx.keyService.rotateKeys(keyB.kid);

    if (!keyC || typeof keyC === 'boolean') {
      throw new Error('keyC is not generated');
    }

    await ctx.redis.del(CacheKeys.kms.publicKey(kid));
    await ctx.redis.del(CacheKeys.kms.jwks());
    await ctx.redis.del(CacheKeys.kms.activePrivateKey());

    await expect(ctx.tokenService.verifyToken(aliceToken)).rejects.toThrow();
  });
});
