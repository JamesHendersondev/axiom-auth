import type * as schema from '@/schema';
import { TenantScope } from '@/tenant-access';

export class UnitOfWork {
  private db: schema.MyDatabase;
  private tenantId: string;

  constructor(db: schema.MyDatabase, tenantId: string) {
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
