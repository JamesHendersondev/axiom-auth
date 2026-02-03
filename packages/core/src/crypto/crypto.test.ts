import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyService } from '@/crypto/key.service';
import { TokenService } from '@/crypto/token.service';
import { IoRedisAdapter } from '@/infrastructure/redis/ioredis.adapter';
import { RedisService } from '@/infrastructure/redis/redis.service';

describe('Crypto testing', async () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await queryClient.end();
    await redisClient.quit();
  });

  const queryClient = postgres(env.DATABASE_URL);

  const db = drizzle(queryClient, { schema });

  const unitOfWork = new UnitOfWork(db as any, 'system');

  // @ts-expect-error - Nominal type mismatch across packages
  const keyRepository = new KeyRepository(db, unitOfWork);

  const redisClient = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(redisClient);
  const redisService = new RedisService(adapter);

  const keyService = new KeyService(keyRepository, redisService);
  const tokenService = new TokenService(keyService);

  it('The Happy Path (Sign & Verify)', async () => {
    const payload = { userId: 'user_123', role: 'admin' };

    await keyService.generateKey('active');

    const token = await tokenService.signAccessToken(payload);

    expect(token).toBeDefined();
    expect(token.startsWith('v4.public.')).toBe(true);

    const verified = await tokenService.verifyToken(token);

    expect(verified.userId).toBe(payload.userId);
    expect(verified.role).toBe(payload.role);

    expect(verified.iss).toBe('axiom-auth');
  });

  it('The Rotation Survival (The Critical Test)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startTime = new Date('2026-01-01T10:00:00Z');
    vi.setSystemTime(startTime);

    await keyService.generateKey('active');
    const payload = { userId: 'alice', role: 'user' };
    const aliceToken = await tokenService.signAccessToken(payload);

    const rotationTime = new Date(startTime.getTime() + 31 * 24 * 60 * 60 * 1000);
    vi.setSystemTime(rotationTime);
    await keyService.rotateKeys();

    const verificationTime = new Date(startTime.getTime() + 5 * 60 * 1000);
    vi.setSystemTime(verificationTime);

    const verified = await tokenService.verifyToken(aliceToken);
    expect(verified.userId).toBe('alice');
    expect(verified.iss).toBe('axiom-auth');

    vi.useRealTimers();
  });
});
