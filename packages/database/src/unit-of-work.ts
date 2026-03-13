import { OutboxStatus } from '@axiom/config';
import { logger } from '@axiom/utils';
import { type DatabaseInstance, getDb } from './connection';
import { handleDatabaseError } from './error-translator';
import * as schema from './schema';
import { TenantScope } from './tenant-access';

export class UnitOfWork {
  private db: DatabaseInstance;
  private tenantId: string;

  constructor(tenantId = 'system', db?: DatabaseInstance) {
    this.db = db ?? getDb();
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
          await tx.insert(schema.outbox).values(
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
        Promise.allSettled(hooks.map((hook) => hook())).catch((err: unknown) => {
          logger.error({ err, tenantId: this.tenantId }, 'UnitOfWork: Post-commit hook failed');
        });
      }
    }

    return result;
  }
}
