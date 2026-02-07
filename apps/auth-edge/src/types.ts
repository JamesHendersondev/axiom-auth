/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */

import type { logger } from '@axiom/utils';
import type { success } from '@/lib/response';
import type { createServices } from '@/lib/services';

export interface AppBindings {
  DATABASE_URL: string;
  EDGE_REDIS_URL: string;
  EDGE_REDIS_TOKEN: string;
  APP_ENV: 'development' | 'production' | 'test';
  AUTH_PEPPER: string;
}

export interface AppVariables {
  services: ReturnType<typeof createServices>;
  tenantId: string;
  traceId: string;
  logger: typeof logger;
  success: typeof success;
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
