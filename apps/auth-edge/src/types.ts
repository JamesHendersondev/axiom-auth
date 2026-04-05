/** biome-ignore-all lint/style/useNamingConvention: These are okay for Hono and Env */

import type { UserPayload } from '@axiom/core';
import type { logger } from '@axiom/utils';
import type { success } from '@/lib/response';
import type { createServices } from '@/lib/services';
import type { getConnectionsFromEnv } from './lib/infra';

export interface AppBindings {
  DATABASE_URL: string;
  EDGE_REDIS_URL: string;
  EDGE_REDIS_TOKEN: string;
  APP_ENV: 'development' | 'production' | 'test';
  AUTH_PEPPER: string;
  ALLOWED_ORIGINS: string;
  REDIS_PREFIX?: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  OTEL_EXPORTER_OTLP_ENDPOINT: string;
  OTEL_EXPORTER_OTLP_HEADERS: string;
  S3_ACCESS_KEY_ID: string;
  S3_SECRET_ACCESS_KEY: string;
  S3_ENDPOINT: string;
  S3_REGION: string;
  S3_BUCKET_NAME: string;
  STORAGE_PUBLIC_URL: string;
}

export interface AppVariables {
  services: ReturnType<typeof createServices>;
  connections: typeof getConnectionsFromEnv;
  tenantId: string;
  traceId: string;
  logger: typeof logger;
  success: typeof success;
  user: UserPayload;
  theme: {
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  };
}

export type HonoContext = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
