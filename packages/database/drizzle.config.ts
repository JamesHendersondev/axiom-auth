import { env } from '@axiom/utils/env';
import { loadEnv } from '@axiom/utils/env-loader';
import { defineConfig } from 'drizzle-kit';

loadEnv();

const databaseUrl = env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in your environment variables.');
}

export default defineConfig({
  schema: './src/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
});
