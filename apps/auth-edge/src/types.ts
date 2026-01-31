/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */
import type { logger } from '@axiom/utils';

export interface AppBindings {
  DATABASE_URL: string;
  REDIS_URL: string;
  APP_ENV: 'development' | 'production' | 'test';
}

export interface AppVariables {
  traceId: string;
  logger: typeof logger;
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
