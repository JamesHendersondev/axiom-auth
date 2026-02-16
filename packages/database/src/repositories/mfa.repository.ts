import { and, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../schema';
import { mfaFactors } from '../schema';
import type { UnitOfWork } from '../unit-of-work';

export class MfaRepository {
  constructor(
    private readonly db: PostgresJsDatabase<typeof schema>,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async findPendingByUserId(userId: string, type = 'totp') {
    const [record] = await this.db
      .select()
      .from(mfaFactors)
      .where(
        and(
          eq(mfaFactors.userId, userId),
          eq(mfaFactors.type, type),
          eq(mfaFactors.status, 'pending'),
        ),
      )
      .limit(1);
    return record;
  }

  async findActiveByUserId(userId: string, type = 'totp') {
    const [record] = await this.db
      .select()
      .from(mfaFactors)
      .where(
        and(
          eq(mfaFactors.userId, userId),
          eq(mfaFactors.type, type),
          eq(mfaFactors.status, 'active'),
        ),
      )
      .limit(1);
    return record;
  }

  async create(data: typeof mfaFactors.$inferInsert) {
    if (data.status === 'pending') {
      await this.db
        .delete(mfaFactors)
        .where(and(eq(mfaFactors.userId, data.userId), eq(mfaFactors.status, 'pending')));
    }
    const [record] = await this.db.insert(mfaFactors).values(data).returning({ id: mfaFactors.id });
    return { id: record.id };
  }

  async activate(factorId: string) {
    await this.db
      .update(mfaFactors)
      .set({ status: 'active', updatedAt: new Date() })
      .where(eq(mfaFactors.id, factorId));
  }
}
