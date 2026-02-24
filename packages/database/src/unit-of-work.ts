import { logger } from '@axiom/utils';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from './schema';
import { outbox } from './schema';
import { TenantScope } from './tenant-access';
import { handleDatabaseError } from './error-translator';
import { OutboxStatus } from '@axiom/config';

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
      try {
        const scope = new TenantScope(tx, this.tenantId);
        usedScope = scope;

        const data = await callback(scope);

        const events = scope.getStagedEvents();
        if (events.length > 0) {
          await tx.insert(outbox).values(
            events.map((e) => ({
              tenantId: this.tenantId,
              eventName: e.eventName,
              payload: e.payload,
              status: OutboxStatus.PENDING,
            })),
          );
        }

        return data;
      } catch (error) {
        handleDatabaseError(error);
        throw error;
      }
    });

    if (usedScope) {
      const hooks = usedScope.getHooks();
      if (hooks.length > 0) {
        Promise.allSettled(hooks.map((hook) => hook())).catch((err) => {
          logger.error('Post-commit hook failed', err);
        });
      }
    }

    return result;
  }
}
