import { AuthService, PasswordService } from '@axiom/core';
import * as schema from '@axiom/database';
import { UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { drizzle } from 'drizzle-orm/postgres-js';
import { type Context, Hono } from 'hono';
import postgres from 'postgres';
import { validateBody } from '@/middleware/validation';
import { RegisterSchema, type RegisterType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const jwks = new Hono<HonoContext>();

jwks.post('/register', validateBody(RegisterSchema), async (c: Context<HonoContext>) => {
  const tenetId = c.req.header('X-Tenant-Id');

  if (!tenetId) {
    throw new ApiError('Missing Tenet ID', 400);
  }

  const queryClient = postgres(c.env.DATABASE_URL);
  const db = drizzle(queryClient, { schema });

  const passwordService = new PasswordService(c.env.AUTH_PEPPER);
  const uof = new UnitOfWork(db, tenetId);
  const authService = new AuthService(uof, passwordService);

  const validatedData = c.get('validData') as RegisterType;

  const user = await authService.register({
    ...validatedData,
    tenantId: tenetId,
  });

  return c.json(user, 201);
});

export default jwks;
