import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '@/schema';
import { TenantScope } from '@/tenant-access';

export class UnitOfWork {
  private db: PostgresJsDatabase<typeof schema>;
  private tenantId: string;

  constructor(db: PostgresJsDatabase<typeof schema>, tenantId = 'system') {
    this.db = db;
    this.tenantId = tenantId;
  }

  async execute<T>(callback: (scope: TenantScope) => Promise<T>): Promise<T> {
    return await this.db.transaction(async (tx) => {
      const scope = new TenantScope(tx, this.tenantId);

      const result = await callback(scope);

      return result;
    });
  }
}
