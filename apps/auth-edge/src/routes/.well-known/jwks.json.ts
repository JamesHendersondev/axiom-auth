import { KeyService, RedisService } from '@axiom/core';
import { KeyRepository, UnitOfWork } from '@axiom/database';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import { Hono } from 'hono';
import postgres from 'postgres';
import type { HonoContext } from '@/types';

const jwks = new Hono<HonoContext>();

jwks.get('/.well-known/jwks.json', async (c) => {
  const { DATABASE_URL, EDGE_REDIS_URL, EDGE_REDIS_TOKEN } = c.env;

  const redisInstance = new Redis({
    url: EDGE_REDIS_URL,
    token: EDGE_REDIS_TOKEN,
  });

  const redisService = new RedisService(redisInstance, EDGE_REDIS_URL);

  const queryClient = postgres(DATABASE_URL);

  const db = drizzle(queryClient);

  // @ts-expect-error i will fix this error.
  const unitOfWork = new UnitOfWork(db);
  const keyRepo = new KeyRepository(db, unitOfWork);
  const keyService = new KeyService(keyRepo, redisService);

  const data = await keyService.getJwks();

  c.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=600');

  return c.json(data);
});

export default jwks;
