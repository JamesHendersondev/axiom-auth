import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from './schema';
import { identities, users } from './schema';

export class TenantScope {
  private postCommitHooks: Array<() => Promise<void>> = [];
  private stagedEvents: Array<{ eventName: string; payload: unknown }> = [];

  constructor(
    protected readonly db: PostgresJsDatabase<typeof schema>,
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

  async findUserByEmail(email: string) {
    const normalizedEmail = email.toLowerCase().trim();

    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(users.tenantId, this.tenantId), orm.eq(users.email, normalizedEmail)),
      with: {
        identities: true,
      },
    });
  }

  async createUser(
    data: Omit<typeof users.$inferInsert, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>,
  ) {
    return this.db
      .insert(users)
      .values({
        ...data,
        email: data.email.toLowerCase().trim(),
        tenantId: this.tenantId,
      })
      .returning();
  }

  async createIdentity(
    userId: string,
    provider: string,
    providerId: string,
    data: Omit<
      typeof identities.$inferInsert,
      'userId' | 'provider' | 'providerId' | 'createdAt' | 'lastSignInAt'
    >,
  ) {
    return this.db
      .insert(identities)
      .values({
        ...data,
        userId,
        provider,
        providerId: providerId.toLowerCase().trim(),
      })
      .returning();
  }

  async updateIdentitySignIn(identityId: string) {
    return this.db
      .update(identities)
      .set({ lastSignInAt: new Date() })
      .where(orm.eq(identities.id, identityId));
  }
}
