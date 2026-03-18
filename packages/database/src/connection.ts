/** biome-ignore-all lint/style/useNamingConvention: Library requirement */

import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index';

export type DatabaseInstance = PostgresJsDatabase<typeof schema>;

let instance: DatabaseInstance | null = null;
let client: postgres.Sql | null = null;

export const connect = (
  url: string,
  options: postgres.Options<Record<string, never>> = {},
): DatabaseInstance => {
  if (instance) return instance;

  client = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {
      //
    },
    ...options,
  });

  instance = drizzle(client, { schema });
  return instance;
};

export const getDb = (): DatabaseInstance => {
  if (!instance) {
    throw new Error('Database not initialized. Call connect(url) first.');
  }
  return instance;
};

export const close = async () => {
  if (client) {
    await client.end();
    client = null;
    instance = null;
  }
};
