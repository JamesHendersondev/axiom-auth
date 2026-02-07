import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import * as schema from '@axiom/database';
import { KeyRepository } from '@axiom/database';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import { Hono } from 'hono';
import postgres from 'postgres';
import type { HonoContext } from '@/types';

const jwks = new Hono<HonoContext>();

jwks.get('/.well-known/jwks.json', async (c) => {
  const { DATABASE_URL, EDGE_REDIS_URL, EDGE_REDIS_TOKEN } = c.env;

  const redisClient = new Redis({
    url: EDGE_REDIS_URL,
    token: EDGE_REDIS_TOKEN,
  });
  const adapter = new UpstashAdapter(redisClient);
  const redisService = new RedisService(adapter);

  const queryClient = postgres(DATABASE_URL);

  const db = drizzle(queryClient, { schema });

  const keyRepo = new KeyRepository(db);
  const keyService = new KeyService(keyRepo, redisService);

  const data = await keyService.getJwks();

  c.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=600');
  return c.get('success')(c, data, 'JWKS.FETCH_SUCCESS');
});

export default jwks;
