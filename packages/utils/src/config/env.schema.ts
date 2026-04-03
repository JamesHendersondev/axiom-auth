/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */
import { z } from 'zod';

export const auditWorkerEnvSchema = z.object({
  CLICKHOUSE_HOST: z.url({ message: 'CLICKHOUSE_HOST must be a valid URL' }),
  CLICKHOUSE_USER: z.string().default('default'),
  CLICKHOUSE_PASSWORD: z.string().optional(),
  CLICKHOUSE_DATABASE: z.string().default('axiom_audit'),
  REDIS_URL: z.url({ message: 'REDIS_URL is required for the stream consumer' }),
});

export type AuditWorkerEnv = z.infer<typeof auditWorkerEnvSchema>;

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).optional().default('info'),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  EDGE_REDIS_URL: z.url(),
  EDGE_REDIS_TOKEN: z.string().min(1),
  METRICS_SCRAPE_TOKEN: z.string(),
});

export type EnvSchema = z.infer<typeof envSchema>;

export const emailWorkerEnvSchema = z.object({
  REDIS_URL: z.url(),
  RESEND_API_KEY: z.string().optional(),
  DEFAULT_FROM_EMAIL: z.string(),
  EMAIL_PROVIDER: z.enum(['console', 'resend']).default('console'),
});

export type EmailWorkerEnvSchema = z.infer<typeof emailWorkerEnvSchema>;
