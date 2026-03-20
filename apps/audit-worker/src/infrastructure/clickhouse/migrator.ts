import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import { createClient } from '@clickhouse/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  const env = createEnv(auditWorkerEnvSchema);

  const client = createClient({
    url: env.CLICKHOUSE_HOST,
    username: env.CLICKHOUSE_USER,
    password: env.CLICKHOUSE_PASSWORD,
    database: env.CLICKHOUSE_DATABASE,
  });

  try {
    logger.info(`🚀 Starting ClickHouse migration for: ${env.CLICKHOUSE_DATABASE}`);

    await client.command({
      query: `CREATE DATABASE IF NOT EXISTS ${env.CLICKHOUSE_DATABASE}`,
    });

    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    await client.command({
      query: schemaSql,
      // biome-ignore lint/style/useNamingConvention: Lib Req
      clickhouse_settings: { database: env.CLICKHOUSE_DATABASE },
    });

    logger.info('✅ ClickHouse migration completed successfully.');
  } catch (error) {
    logger.error({ err: error }, '❌ ClickHouse migration failed');
    process.exit(1);
  } finally {
    await client.close();
  }
}

migrate();
