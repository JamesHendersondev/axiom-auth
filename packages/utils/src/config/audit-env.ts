/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */

import { z } from 'zod';
import { isTest } from './env-loader';

export const auditWorkerEnvSchema = z.object({
  CLICKHOUSE_HOST: z.url({ message: 'CLICKHOUSE_HOST must be a valid URL' }),
  CLICKHOUSE_USER: z.string().default('default'),
  CLICKHOUSE_PASSWORD: z
    .string()
    .min(1, { message: 'CLICKHOUSE_PASSWORD is required' })
    .optional()
    .refine((val) => isTest() || val !== undefined, {
      message: 'CLICKHOUSE_PASSWORD is required',
    }),
  CLICKHOUSE_DATABASE: z.string().default('axiom_audit'),
  REDIS_URL: z.url({ message: 'REDIS_URL is required for the stream consumer' }),
});

export type AuditWorkerEnv = z.infer<typeof auditWorkerEnvSchema>;
