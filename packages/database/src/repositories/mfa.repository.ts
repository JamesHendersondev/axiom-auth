import { and, desc, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../schema';
import { backupCodes, mfaFactors } from '../schema';
import type { UnitOfWork } from '../unit-of-work';

export type MfaRecord = typeof mfaFactors.$inferSelect;

export class MfaRepository {
  constructor(
    private readonly db: PostgresJsDatabase<typeof schema>,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async findByUserId(userId: string): Promise<MfaRecord[]> {
    return await this.db
      .select()
      .from(mfaFactors)
      .where(eq(mfaFactors.userId, userId))
      .orderBy(desc(mfaFactors.createdAt));
  }

  async findPendingByUserId(userId: string, type = 'totp'): Promise<MfaRecord | undefined> {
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

  async findActiveByUserId(userId: string, type = 'totp'): Promise<MfaRecord | undefined> {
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

  async create(data: typeof mfaFactors.$inferInsert): Promise<{ id: string }> {
    if (data.status === 'pending') {
      await this.db
        .delete(mfaFactors)
        .where(
          and(
            eq(mfaFactors.userId, data.userId),
            eq(mfaFactors.type, data.type ?? 'totp'),
            eq(mfaFactors.status, 'pending'),
          ),
        );
    }

    const [record] = await this.db.insert(mfaFactors).values(data).returning({ id: mfaFactors.id });

    return { id: record.id };
  }

  async activate(factorId: string): Promise<void> {
    await this.db
      .update(mfaFactors)
      .set({
        status: 'active',
        updatedAt: new Date(),
      })
      .where(eq(mfaFactors.id, factorId));
  }

  async delete(factorId: string): Promise<void> {
    await this.db.delete(mfaFactors).where(eq(mfaFactors.id, factorId));
  }

  async createBackupCodes(code: string, userId: string): Promise<void> {
    await this.db
      .update(backupCodes)
      .set({
        codeHash: code,
      })
      .where(eq(backupCodes.userId, userId));
  }
}
