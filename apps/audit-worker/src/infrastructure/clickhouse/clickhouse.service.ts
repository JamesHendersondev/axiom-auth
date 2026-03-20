/** biome-ignore-all lint/style/useNamingConvention: pkg req */
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import { type ClickHouseClient, createClient } from '@clickhouse/client';
import { singleton } from 'tsyringe';

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actorId: string;
  event: string;
  ipAddress: string;
  metadata: string;
  timestamp: string | Date;
}

@singleton()
export class ClickHouseService {
  private readonly client: ClickHouseClient;
  private readonly database: string;
  constructor() {
    const workerEnv = createEnv(auditWorkerEnvSchema);
    this.database = workerEnv.CLICKHOUSE_DATABASE;
    this.client = createClient({
      url: workerEnv.CLICKHOUSE_HOST,
      username: workerEnv.CLICKHOUSE_USER,
      password: workerEnv.CLICKHOUSE_PASSWORD,
      database: this.database,
      clickhouse_settings: {
        wait_for_async_insert: 1,
        async_insert: 1,
      },
    });
  }

  async insert(values: AuditLogEntry[]): Promise<void> {
    if (values.length === 0) return;

    try {
      await this.client.insert({
        table: 'audit_logs',
        values,
        format: 'JSONEachRow',
      });
    } catch (err) {
      logger.error({ err, batchSize: values.length }, '❌ ClickHouse Batch Insert Failed');
      throw err;
    }
  }

  async ping(): Promise<boolean> {
    try {
      const result = await this.client.ping();
      return result.success;
    } catch (err) {
      logger.error({ err }, '❌ ClickHouse Ping Failed');
      return false;
    }
  }

  async shutdown(): Promise<void> {
    await this.client.close();
    logger.info('🛑 ClickHouse connection closed.');
  }
}
