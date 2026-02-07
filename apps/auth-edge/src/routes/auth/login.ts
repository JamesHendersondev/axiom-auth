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
import { RegisterSchema, type RegisterType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const registerRoute = new Hono<HonoContext>();

registerRoute.post('/register', validateBody(RegisterSchema), async (c: Context<HonoContext>) => {
  const tenetId = c.req.header('X-Tenant-Id');

  if (!tenetId) {
    throw new ApiError('Missing Tenet ID', 400);
  }

  const redisService = new RedisService(
    new UpstashAdapter(
      new Redis({
        url: c.env.EDGE_REDIS_URL,
        token: c.env.EDGE_REDIS_TOKEN,
      }),
    ),
  );

  const db = drizzle(postgres(c.env.DATABASE_URL), { schema });

  const passwordService = new PasswordService(c.env.AUTH_PEPPER);
  const uof = new UnitOfWork(db, tenetId);

  const tokenService = new TokenService(
    new KeyService(new schema.KeyRepository(db, uof), redisService),
  );

  const authService = new AuthService(uof, passwordService, tokenService);

  const validatedData = c.get('validData') as RegisterType;

  const user = await authService.register({
    ...validatedData,
    tenantId: tenetId,
  });

  return c.json(user, 201);
});

export default registerRoute;
