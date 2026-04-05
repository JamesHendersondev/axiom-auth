import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import {
  type Identity,
  type InsertIdentity,
  type InsertUser,
  identities,
  type User,
  users,
} from '../schema/index';

export class UserRepository {
  constructor(
    readonly db: DatabaseInstance,
    private readonly tenantId: string,
  ) {}

  async getUsers() {
    return this.db.select().from(users).where(orm.eq(users.tenantId, this.tenantId));
  }

  async findByEmail(email: string) {
    const normalizedEmail = email.toLowerCase().trim();

    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(users.tenantId, this.tenantId), orm.eq(users.email, normalizedEmail)),
      with: {
        identities: true,
      },
    });
  }

  async findById(userId: string) {
    return this.db.query.users.findFirst({
      where: orm.and(orm.eq(users.tenantId, this.tenantId), orm.eq(users.id, userId)),
      with: {
        identities: true,
      },
    });
  }

  async create(
    data: Omit<
      InsertUser,
      | 'id'
      | 'tenantId'
      | 'createdAt'
      | 'updatedAt'
      | 'lastLoginLat'
      | 'lastLoginLong'
      | 'lastLoginAt'
    >,
  ): Promise<User> {
    return this.db
      .insert(users)
      .values({
        ...data,
        email: data.email.toLowerCase().trim(),
        tenantId: this.tenantId,
      })
      .returning()
      .then((rows) => rows[0]);
  }

  async createIdentity(
    userId: string,
    provider: string,
    providerId: string,
    data: Omit<
      InsertIdentity,
      'id' | 'userId' | 'provider' | 'providerId' | 'createdAt' | 'lastSignInAt'
    >,
  ): Promise<Identity> {
    return this.db
      .insert(identities)
      .values({
        ...data,
        userId,
        provider,
        providerId: providerId.toLowerCase().trim(),
      })
      .returning()
      .then((rows) => rows[0]);
  }

  async updateIdentitySignIn(identityId: string) {
    return this.db
      .update(identities)
      .set({ lastSignInAt: new Date() })
      .where(orm.eq(identities.id, identityId));
  }

  async updateLoginMetadata(userId: string, lat: number, long: number): Promise<User> {
    const [user] = await this.db
      .update(users)
      .set({
        lastLoginLat: lat,
        lastLoginLong: long,
        lastLoginAt: new Date(),
      })
      .where(orm.eq(users.id, userId))
      .returning();
    return user;
  }
  async updatePassword(userId: string, provider: string, newHash: string): Promise<void> {
    await this.db
      .update(identities)
      .set({ passwordHash: newHash })
      .where(orm.and(orm.eq(identities.userId, userId), orm.eq(identities.provider, provider)));
  }

  async verifyEmail(userId: string): Promise<void> {
    await this.db
      .update(users)
      .set({ emailVerifiedAt: new Date() })
      .where(orm.eq(users.id, userId));
  }

  async update(userId: string, data: Partial<Pick<User, 'name' | 'avatarUrl'>>): Promise<User> {
    const [updatedUser] = await this.db
      .update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(orm.and(orm.eq(users.id, userId), orm.eq(users.tenantId, this.tenantId)))
      .returning();

    if (!updatedUser) {
      throw new Error('User not found or unauthorized for update');
    }

    return updatedUser;
  }
}
