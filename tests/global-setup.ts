import path from 'node:path';
import { env } from '@axiom/utils';
import dotenv from 'dotenv';
import { Client } from 'pg';

dotenv.config({ path: path.resolve(__dirname, '../.env.test') });

export default async function setup() {
  // biome-ignore lint/suspicious/noConsole: Allowed for test setup logging
  console.log('🔍 Checking Local Test Environment...');

  const dbUrl = env.DATABASE_URL;
  const redisUrl = env.REDIS_URL;

  if (!dbUrl || !redisUrl) {
    throw new Error('❌ Missing DATABASE_URL or REDIS_URL in .env.test');
  }

  if (!dbUrl.includes('test') && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1')) {
    // biome-ignore lint/suspicious/noConsole: Critical warning for devs
    console.warn('⚠️  WARNING: You are running tests against a non-local database!');
    // biome-ignore lint/suspicious/noConsole: Critical warning for devs
    console.warn(`   Target: ${dbUrl}`);
  }

  const client = new Client({ connectionString: dbUrl });
  try {
    await client.connect();
    await client.query('SELECT 1');
    await client.end();
    // biome-ignore lint/suspicious/noConsole: Allowed for test setup logging
    console.log('✅ Connected to Test Database.');
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: Allowed for test setup logging
    console.error('❌ Could not connect to Test Database.');
    // biome-ignore lint/suspicious/noConsole: Allowed for test setup logging
    console.error('   Ensure your .env.test is correct and Postgres is running.');
    throw error;
  }
}
