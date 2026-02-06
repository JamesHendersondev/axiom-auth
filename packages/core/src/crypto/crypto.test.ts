import { KeyStatus } from '@axiom/config';
import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CacheKeys } from '@/infrastructure/redis/utils/keys';
import { IoRedisAdapter } from '../infrastructure/redis/adapters/ioredis.adapter';
import { RedisService } from '../infrastructure/redis/services/redis.service';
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
    await db.delete(schema.keys);
    await redisClient.flushdb();
  });

  afterAll(async () => {
    await queryClient.end();
    await redisClient.quit();
  });

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = { userId: 'user_123', role: 'admin' };
    await keyService.generateKey('active');
    const token = await tokenService.signAccessToken(payload);
    expect(token).toBeDefined();
    const verified = await tokenService.verifyToken(token);
    expect(verified.userId).toBe(payload.userId);
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await keyService.generateKey('active');

    const aliceToken = await tokenService.signAccessToken(
      { userId: 'alice' },
      { expiresIn: '60d' },
    );

    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);

    await keyService.rotateKeys();

    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.userId).toBe('alice');

    vi.useRealTimers();
  });

  it('The Retirement (Security Enforcement)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await keyService.generateKey(KeyStatus.ACTIVE);

    const aliceToken = await tokenService.signAccessToken(
      { userId: 'alice' },
      { expiresIn: '100d' },
    );

    const parts = aliceToken.split('.');
    const footerRaw = Buffer.from(parts[3], 'base64url').toString();
    const { kid } = JSON.parse(footerRaw);

    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    await keyService.rotateKeys();

    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.userId).toBe('alice');

    vi.advanceTimersByTime(40 * 24 * 60 * 60 * 1000);
    await keyService.rotateKeys();

    await redisService.del(CacheKeys.kms.publicKey(kid));
    await redisService.del(CacheKeys.kms.jwks());
    await redisService.del(CacheKeys.kms.activePrivateKey());

    await expect(tokenService.verifyToken(aliceToken)).rejects.toThrow();

    vi.useRealTimers();
  });
});
