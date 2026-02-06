import { KeyStatus } from '@axiom/config';
import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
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

    vi.setSystemTime(new Date(startTime.getTime() + 31 * 24 * 60 * 60 * 1000));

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

    const aliceToken = await tokenService.signAccessToken({ userId: 'alice' });

    const rotation1Time = new Date(startTime.getTime() + 31 * 24 * 60 * 60 * 1000);
    vi.setSystemTime(rotation1Time);
    await keyService.rotateKeys();

    const stillValid = await tokenService.verifyToken(aliceToken);
    expect(stillValid.userId).toBe('alice');

    const rotation2Time = new Date(rotation1Time.getTime() + 31 * 24 * 60 * 60 * 1000);
    vi.setSystemTime(rotation2Time);
    await keyService.rotateKeys();

    await expect(tokenService.verifyToken(aliceToken)).rejects.toThrow();

    vi.useRealTimers();
  });
});
