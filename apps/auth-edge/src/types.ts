/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */
import type { logger } from '@axiom/utils';

export interface AppBindings {
  DATABASE_URL: string;
  EDGE_REDIS_URL: string;
  EDGE_REDIS_TOKEN: string;
  APP_ENV: 'development' | 'production' | 'test';
  AUTH_PEPPER: string;
}

export interface AppVariables {
  traceId: string;
  logger: typeof logger;
  validData: unknown;
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
