import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { UnitOfWork } from '@/unit-of-work';
import * as schema from '../schema';

export class UserRepository {
  constructor(
    readonly db: PostgresJsDatabase<typeof schema>,
    private readonly tenantId: string,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async getUsers() {
    return this.db.select().from(schema.users).where(orm.eq(schema.users.tenantId, this.tenantId));
  }

  async findUserByEmail(email: string) {
    const normalizedEmail = email.toLowerCase().trim();

    return this.db.query.users.findFirst({
      where: orm.and(
        orm.eq(schema.users.tenantId, this.tenantId),
        orm.eq(schema.users.email, normalizedEmail),
      ),
      with: {
        identities: true,
      },
    });
  }

  async createUser(
    data: Omit<typeof schema.users.$inferInsert, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>,
  ) {
    return this.db
      .insert(schema.users)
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
      typeof schema.identities.$inferInsert,
      'userId' | 'provider' | 'providerId' | 'createdAt' | 'lastSignInAt'
    >,
  ) {
    return this.db
      .insert(schema.identities)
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
      .update(schema.identities)
      .set({ lastSignInAt: new Date() })
      .where(orm.eq(schema.identities.id, identityId));
  }
}
