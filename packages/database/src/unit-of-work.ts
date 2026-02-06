import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from './schema';
import { TenantScope } from './tenant-access';

export class UnitOfWork {
  private db: PostgresJsDatabase<typeof schema>;
  private tenantId: string;

  constructor(db: PostgresJsDatabase<typeof schema>, tenantId = 'system') {
    this.db = db;
    this.tenantId = tenantId;
  }

  async execute<T>(callback: (scope: TenantScope) => Promise<T>): Promise<T> {
    let usedScope: TenantScope | undefined;

    const result = await this.db.transaction(async (tx) => {
      const scope = new TenantScope(tx, this.tenantId);

      usedScope = scope;

      return await callback(scope);
    });

    if (usedScope) {
      const hooks = usedScope.getHooks();
      if (hooks.length > 0) {
        await Promise.allSettled(hooks.map((hook: () => Promise<void>) => hook()));
      }
    }

    return result;
  }
}
