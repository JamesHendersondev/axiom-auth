import {
  AuthService,
  KeyService,
  PasswordService,
  RedisService,
  TokenService,
  UpstashAdapter,
} from '@axiom/core';
import * as schema from '@axiom/database';
import { UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { Redis } from '@upstash/redis';
import { drizzle } from 'drizzle-orm/postgres-js';
import { type Context, Hono } from 'hono';
import postgres from 'postgres';
import { validateBody } from '@/middleware/validation';
import { LoginSchema, type LoginType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const loginRoute = new Hono<HonoContext>();

loginRoute.post('/login', validateBody(LoginSchema), async (c: Context<HonoContext>) => {
  const tenetId = c.req.header('X-Tenant-Id');

  if (!tenetId) {
    throw new ApiError('Missing Tenet ID', 400);
  }

  const db = drizzle(postgres(c.env.DATABASE_URL), { schema });

  const redisService = new RedisService(
    new UpstashAdapter(
      new Redis({
        url: c.env.EDGE_REDIS_URL,
        token: c.env.EDGE_REDIS_TOKEN,
      }),
    ),
  );

  const passwordService = new PasswordService(c.env.AUTH_PEPPER);
  const uof = new UnitOfWork(db, tenetId);

  const tokenService = new TokenService(
    new KeyService(new schema.KeyRepository(db, uof), redisService),
  );

  const authService = new AuthService(uof, passwordService, tokenService);

  const validatedData = c.get('validData') as LoginType;

  const result = await authService.login({
    ...validatedData,
    tenantId: tenetId,
  });

  return c.json(
    {
      user: result.user,
      accessToken: result.accessToken,
    },
    200,
  );
});

export default loginRoute;
