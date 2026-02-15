import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { BackupCodeRepository } from './repositories/backup-code.repository';
import { UserRepository } from './repositories/user.repository';
import type * as schema from './schema';

export class TenantScope {
  private postCommitHooks: Array<() => Promise<void>> = [];
  private stagedEvents: Array<{ eventName: string; payload: unknown }> = [];
  public readonly users: UserRepository;
  public readonly backupCodes: BackupCodeRepository;

  constructor(
    public readonly db: PostgresJsDatabase<typeof schema>,
    readonly tenantId: string,
  ) {
    this.users = new UserRepository(db, tenantId);
    this.backupCodes = new BackupCodeRepository(db);
  }

  public addPostCommitHook(fn: () => Promise<void>) {
    this.postCommitHooks.push(fn);
  }

  public getHooks() {
    return this.postCommitHooks;
  }

  public queueEvent(eventName: string, payload: unknown) {
    this.stagedEvents.push({ eventName, payload });
  }

  public getStagedEvents() {
    return this.stagedEvents;
  }
}
