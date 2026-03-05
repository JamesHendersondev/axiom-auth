import { KeyStatus, UserRole } from '@axiom/config';
import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils/env';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { KeyService } from './key.service';
import { TokenService } from './token.service';

describe('Crypto testing', async () => {
  const filePrefix = crypto.randomUUID();
  const queryClient = postgres(env.DATABASE_URL);
  const db = drizzle(queryClient, { schema }) as any;
  const unitOfWork = new UnitOfWork(db, filePrefix);
  const keyRepository = new KeyRepository(db, unitOfWork);
  const redisClient = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(redisClient);
  const redisService = new RedisService(adapter, filePrefix);
  const keyService = new KeyService(keyRepository, redisService);
  const tokenService = new TokenService(keyService);

  beforeEach(async () => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await queryClient.end();
    await redisClient.quit();
  });

  it('should skip rotation if another instance holds the lock', async () => {
    const lockKey = CacheKeys.kms.rotationLock();
    await redisService.set(lockKey, 'locked', 30);
    const result = await keyService.rotateKeys();
    expect(result).toBe(false);
    await redisService.del(lockKey);
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = {
      sub: 'user_123',
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      tid: 'tenant_1',
    };
    await keyService.generateKey(KeyStatus.ACTIVE);
    const token = await tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await tokenService.verifyToken(token);
    expect(verified.sub).toBe(payload.sub);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);
    await keyService.generateKey(KeyStatus.ACTIVE);
    const aliceToken = await tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '60d' },
    );
    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    await keyService.rotateKeys();
    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');
    vi.useRealTimers();
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);
    const keyA = await keyService.generateKey(KeyStatus.ACTIVE);
    const aliceToken = await tokenService.signAccessToken(
      { sub: 'alice', email: 'alice@test.com', role: UserRole.MEMBER, tid: 'tenant_1' },
      { expiresIn: '100d' },
      keyA.kid,
    );
    const parts = aliceToken.split('.');
    const footerRaw = Buffer.from(parts[3], 'base64url').toString();
    const { kid } = JSON.parse(footerRaw);
    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    const keyB = await keyService.rotateKeys(keyA.kid);
    if (!keyB || typeof keyB === 'boolean') throw new Error('KeyB is not generated');
    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.sub).toBe('alice');
    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    const keyC = await keyService.rotateKeys(keyB.kid);
    if (!keyC || typeof keyC === 'boolean') throw new Error('keyC is not generated');

    await db.delete(schema.keys).where(eq(schema.keys.id, kid));

    await redisService.del(CacheKeys.kms.publicKey(kid));
    await redisService.del(CacheKeys.kms.jwks());
    await redisService.del(CacheKeys.kms.activePrivateKey());
    await expect(tokenService.verifyToken(aliceToken)).rejects.toThrow();
    vi.useRealTimers();
  });
});
