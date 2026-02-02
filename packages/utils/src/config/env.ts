/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */

import { z } from 'zod';
import { loadEnv } from './env-loader';

loadEnv();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).optional().default('info'),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, {
    message: 'DATABASE_URL must start with postgres:// or postgresql://',
  }),
  REDIS_URL: z.string().regex(/^redis(s)?:\/\//, {
    message: 'REDIS_URL must start with redis:// or rediss://',
  }),
  EDGE_REDIS_URL: z.string().url({
    message: 'EDGE_REDIS_URL must be a valid URL',
  }),
  EDGE_REDIS_TOKEN: z.string().min(1, {
    message: 'EDGE_REDIS_TOKEN is required',
  }),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  (async () => {
    const { logger } = await import('@/logger');
    logger.error('Invalid environment variables:');
    logger.error(JSON.stringify(parsedEnv.error.flatten(), null, 2));
    throw new Error('Invalid environment variables.');
  })();
}

export const env = parsedEnv.data;
