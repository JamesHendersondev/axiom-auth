import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from './schema';
import { users } from './schema';

export class TenantScope {
  private postCommitHooks: Array<() => Promise<void>> = [];
  private stagedEvents: Array<{ eventName: string; payload: unknown }> = [];

  constructor(
    public readonly db: PostgresJsDatabase<typeof schema>,
    private readonly tenantId: string,
  ) {}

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

  async getUsers() {
    return this.db.select().from(users).where(orm.eq(users.tenantId, this.tenantId));
  }
}
