import { env, loadEnv } from '@axiom/utils';
import { defineConfig } from 'drizzle-kit';

loadEnv({ env: 'test' });

const databaseUrl = env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in your environment variables.');
}

export default defineConfig({
  schema: './src/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
});
