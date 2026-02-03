import * as schema from '@axiom/database';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import Redis from 'ioredis';
import postgres from 'postgres';
import { describe, it } from 'vitest';
import { KeyService } from '@/crypto/key.service';
import { TokenService } from '@/crypto/token.service';
import { IoRedisAdapter } from '@/infrastructure/redis/ioredis.adapter';
import { RedisService } from '@/infrastructure/redis/redis.service';

describe('Crypto testing', async () => {
  const queryClient = postgres(env.DATABASE_URL);

  const db = drizzle(queryClient, { schema });

  const unitOfWork = new UnitOfWork(db as any, 'system');

  // @ts-expect-error - Nominal type mismatch across packages
  const keyRepository = new KeyRepository(db, unitOfWork);

  const redisClient = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(redisClient);
  const redisService = new RedisService(adapter);

  const keyService = new KeyService(keyRepository, redisService);
  // biome-ignore lint/correctness/noUnusedVariables: start working in a bit
  const tokenService = new TokenService(keyService);

  it('The Happy Path (Sign & Verify)', async () => {
    // working on it
  });
});
