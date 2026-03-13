import { KeyService, RedisService, UpstashAdapter } from '@axiom/core';
import { getDb, KeyRepository } from '@axiom/database';
import { Redis } from '@upstash/redis';
import { Hono } from 'hono';
import type { HonoContext } from '@/types';

const jwks = new Hono<HonoContext>();

jwks.get('*', async (c) => {
  const { EDGE_REDIS_URL, EDGE_REDIS_TOKEN } = c.env;

  const redisClient = new Redis({
    url: EDGE_REDIS_URL,
    token: EDGE_REDIS_TOKEN,
  });
  const adapter = new UpstashAdapter(redisClient);
  const redisService = new RedisService(adapter);

  const db = getDb();

  const keyRepo = new KeyRepository(db);
  const keyService = new KeyService(keyRepo, redisService);

  const data = await keyService.getJwks();

  c.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=600');
  return c.get('success')(c, data, 'JWKS.FETCH_SUCCESS');
});

export default jwks;
