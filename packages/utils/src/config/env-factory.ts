import { type ZodObject, type ZodRawShape, z } from 'zod';
import { logger } from '../logger';
import { loadEnv } from './env-loader';

export const parseEnv = <T extends ZodRawShape>(schema: ZodObject<T>) => {
  loadEnv();

  try {
    return schema.parse(process.env);
  } catch (err) {
    logger.error('❌ Invalid environment variables:');
    if (err instanceof z.ZodError) {
      const flattened = err.flatten().fieldErrors as Record<string, string[] | undefined>;
      for (const [field, messages] of Object.entries(flattened)) {
        logger.error(`   - ${field}: ${messages?.join(', ')}`);
      }
    } else {
      logger.error(err);
    }
    process.exit(1);
  }
};

export const createEnv = <T extends ZodRawShape>(schema: ZodObject<T>) => {
  return parseEnv(schema) as z.infer<ZodObject<T>>;
};
