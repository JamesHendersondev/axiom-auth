import { KeyStatus, UserRole } from '@axiom/config';
import * as schema from '@axiom/database';
import { eq } from 'drizzle-orm';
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
    vi.useRealTimers();
    await ctx.teardown();
  });

  it('should skip rotation if another instance holds the lock', async () => {
    const lockKey = CacheKeys.kms.rotationLock();
    await ctx.redis.set(lockKey, 'locked', 30);

    const result = await ctx.keyService.rotateKeys();

    expect(result).toBe(false);
    await ctx.redis.del(lockKey);
  });

  it('should allow token reuse within validity window', async () => {
    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const payload = {
      sub: 'user_123',
      email: 'user@test.com',
      role: UserRole.MEMBER,
      tid: 'tenant_1',
    };
    const token = await ctx.tokenService.signAccessToken(payload);

    const firstVerify = await ctx.tokenService.verifyToken(token);
    const secondVerify = await ctx.tokenService.verifyToken(token);

    expect(firstVerify.sub).toBe(payload.sub);
    expect(secondVerify.sub).toBe(payload.sub);
  });

  it('should reject expired tokens', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const token = await ctx.tokenService.signAccessToken(
      { sub: 'user_123', email: 'user@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '1s' },
    );

    vi.setSystemTime(new Date(startTime.getTime() + 120000));

    await expect(ctx.tokenService.verifyToken(token)).rejects.toThrow();
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = {
      sub: 'user_123',
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      tid: 'tenant_1',
    };
    await ctx.keyService.generateKey(KeyStatus.ACTIVE);
    const token = await ctx.tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await ctx.tokenService.verifyToken(token);
    expect(verified.sub).toBe(payload.sub);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await ctx.keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await ctx.tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '60d' },
    );

    vi.setSystemTime(new Date(startTime.getTime() + 40 * 24 * 60 * 60 * 1000));
    await ctx.keyService.rotateKeys();

    const verified = await ctx.tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    const keyA = await ctx.keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await ctx.tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '100d' },
      keyA.kid,
    );

    const parts = aliceToken.split('.');
    const footerRaw = Buffer.from(parts[3], 'base64url').toString();
    const { kid } = JSON.parse(footerRaw);

    vi.setSystemTime(new Date(startTime.getTime() + 40 * 24 * 60 * 60 * 1000));

    const keyB = await ctx.keyService.rotateKeys(keyA.kid);

    if (!keyB || typeof keyB === 'boolean') {
      throw new Error('KeyB is not generated');
    }

    const verified = await ctx.tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');

    vi.setSystemTime(new Date(startTime.getTime() + 80 * 24 * 60 * 60 * 1000));

    const keyC = await ctx.keyService.rotateKeys(keyB.kid);

    if (!keyC || typeof keyC === 'boolean') {
      throw new Error('keyC is not generated');
    }

    await ctx.db.delete(schema.keys).where(eq(schema.keys.id, kid));

    await ctx.redis.del(CacheKeys.kms.publicKey(kid));
    await ctx.redis.del(CacheKeys.kms.jwks());
    await ctx.redis.del(CacheKeys.kms.activePrivateKey());

    await expect(ctx.tokenService.verifyToken(aliceToken)).rejects.toThrow();
  });
});
