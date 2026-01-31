import { z } from 'zod';
import logger from '@/logger';

const validateEnv = <T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  env: Record<string, unknown>,
): z.infer<z.ZodObject<T>> => {
  const result = schema.safeParse(env);

  if (result.success) {
    return result.data;
  }

  const fieldErrors = result.error.flatten().fieldErrors;

  logger.error({ fieldErrors }, 'Invalid Environment Configuration');

  throw new Error('Environment validation failed');
};

const commonEnvSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).optional().default('info'),
});

export { validateEnv, commonEnvSchema };
