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
import type { Context } from 'hono';
import type { HonoContext } from '@/types';
import { getConnectionsFromEnv } from './infra';

export const getService = {
  authService: async (c: Context<HonoContext>, tenetId: string) => {
    const connection = getConnectionsFromEnv(c);

    const redisService = new RedisService(new UpstashAdapter(connection.redis));

    const passwordService = new PasswordService(c.env.AUTH_PEPPER);
    const uof = new UnitOfWork(connection.db, tenetId);

    const tokenService = new TokenService(
      new KeyService(new schema.KeyRepository(connection.db, uof), redisService),
    );

    return new AuthService(uof, passwordService, tokenService);
  },
};
