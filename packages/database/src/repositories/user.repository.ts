import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';

export class UserRepository {
  constructor(
    readonly db: DatabaseInstance,
    private readonly tenantId: string,
  ) {}

  async getUsers() {
    return this.db.select().from(schema.users).where(orm.eq(schema.users.tenantId, this.tenantId));
  }

  async findByEmail(email: string) {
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

  async findById(userId: string) {
    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(schema.users.tenantId, this.tenantId), orm.eq(schema.users.id, userId)),
      with: {
        identities: true,
      },
    });
  }

  async create(
    data: Omit<typeof schema.users.$inferInsert, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>,
  ) {
    return this.db
      .insert(schema.users)
      .values({
        ...data,
        email: data.email.toLowerCase().trim(),
        tenantId: this.tenantId,
      })
      .returning()
      .then((rows: (typeof schema.users.$inferSelect)[]) => rows[0]);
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
      .returning()
      .then((rows: (typeof schema.identities.$inferSelect)[]) => rows[0]);
  }

  async updateIdentitySignIn(identityId: string) {
    return this.db
      .update(schema.identities)
      .set({ lastSignInAt: new Date() })
      .where(orm.eq(schema.identities.id, identityId));
  }
}
