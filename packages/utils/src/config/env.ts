/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */

import { type ZodObject, type ZodRawShape, z } from 'zod';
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
  EDGE_REDIS_URL: z.url({
    message: 'EDGE_REDIS_URL must be a valid URL',
  }),
  EDGE_REDIS_TOKEN: z.string().min(1, {
    message: 'EDGE_REDIS_TOKEN is required',
  }),
});

const parseEnv = (schema: ZodObject<ZodRawShape>) => {
  try {
    return schema.parse(process.env);
  } catch (err) {
    (async () => {
      const { logger } = await import('../logger');
      logger.error('Invalid environment variables:');
      if (err instanceof z.ZodError) {
        logger.error(JSON.stringify(err.flatten(), null, 2));
      } else {
        logger.error(err);
      }
    })();
    throw err;
  }
};

export const env = parseEnv(envSchema) as z.infer<typeof envSchema>;
export const createEnv = <T extends ZodRawShape>(
  schema: ZodObject<T> = envSchema as unknown as ZodObject<T>,
) => parseEnv(schema as unknown as ZodObject<ZodRawShape>) as z.infer<ZodObject<T>>;
