/** biome-ignore-all lint/style/useNamingConvention: pkg req */
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env';
import { ClickHouseClient, createClient, Logger } from '@clickhouse/client';
import { singleton } from 'tsyringe';

interface AuditLogEntry {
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
      host: workerEnv.CLICKHOUSE_HOST,
      username: workerEnv.CLICKHOUSE_USER,
      password: workerEnv.CLICKHOUSE_PASSWORD,
      database: this.database,
      clickhouse_settings: {
        wait_for_async_insert: 1,
        async_insert: 1,
      },
    });
  }
}
