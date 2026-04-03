/** biome-ignore-all lint/style/useNamingConvention: Centralized environment bindings for integration tests. */

import { env } from '../config/env';

export const getTestBindings = (prefix?: string) => ({
  APP_ENV: 'test' as const,
  DATABASE_URL: env.DATABASE_URL,
  EDGE_REDIS_URL: env.EDGE_REDIS_URL,
  EDGE_REDIS_TOKEN: env.EDGE_REDIS_TOKEN,
  AUTH_PEPPER: 'test-pepper-secret-value-123456',
  ALLOWED_ORIGINS: 'http://localhost:3000',
  REDIS_PREFIX: prefix,
  STRIPE_SECRET_KEY: 'sk_test_dummy_key',
  STRIPE_WEBHOOK_SECRET: 'whsec_dummy_secret',
  OTEL_EXPORTER_OTLP_ENDPOINT: 'http://localhost:4318',
  OTEL_EXPORTER_OTLP_HEADERS: 'test-key',
});

export type TestBindings = ReturnType<typeof getTestBindings>;
