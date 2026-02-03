//@ts-nocheck Fixing
/** biome-ignore-all lint/suspicious/noEmptyBlockStatements: Currently Fixing */
/** biome-ignore-all lint/correctness/noUnusedVariables: Currently Fixing */

import { KeyRepository, UnitOfWork } from '@axiom/database';
import { env } from '@axiom/utils';
import { drizzle } from 'drizzle-orm';
import Redis from 'ioredis';
import postgres from 'postgres';
import { describe, it } from 'vitest';
import { KeyService } from '@/crypto/key.service';
import { TokenService } from '@/crypto/token.service';
import { RedisService } from '@/infrastructure/redis/redis.service';

describe('Crypto testing', async () => {
  const db = await drizzle(postgres(env.DATABASE_URL));

  const unitOfWork = new UnitOfWork(db);
  const keyRepository = new KeyRepository(drizzle(postgres(env.DATABASE_URL)), unitOfWork);
  const keyService = new KeyService(
    keyRepository,
    new RedisService(new Redis(env.REDIS_URL), env.REDIS_URL),
  );
  const tokenService = new TokenService(keyService);

  it('The Happy Path (Sign & Verify)', async () => {});
});
