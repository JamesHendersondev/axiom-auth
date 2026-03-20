/** biome-ignore-all lint/style/useNamingConvention: ENV NAMES */
import { type EnvSchema, envSchema } from './env.schema';
import { parseEnv } from './env-factory';
import { loadEnv } from './env-loader';

loadEnv();

export const env = parseEnv(envSchema) as EnvSchema;
