/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */

import type { AuthService, PasswordService, RedisService, TokenService } from '@axiom/core';
import type { UnitOfWork } from '@axiom/database';
import type { logger } from '@axiom/utils';
import type { success } from '@/lib/response';

export interface AppBindings {
  DATABASE_URL: string;
  EDGE_REDIS_URL: string;
  EDGE_REDIS_TOKEN: string;
  APP_ENV: 'development' | 'production' | 'test';
  AUTH_PEPPER: string;
}

export interface AppVariables {
  services: {
    authService: AuthService;
    redisService: RedisService;
    tokenService: TokenService;
    passwordService: PasswordService;
    uof: UnitOfWork;
  };
  tenantId: string;
  traceId: string;
  logger: typeof logger;
  success: typeof success;
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
