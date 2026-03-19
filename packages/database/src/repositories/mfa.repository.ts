import { MfaStatus, MfaType } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type InsertMfaFactor, type MfaFactor, mfaFactors } from '../schema/index';
import type { UnitOfWork } from '../unit-of-work';

export class MfaRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async findPendingByUserId(userId: string, type = MfaType.TOTP): Promise<MfaFactor | undefined> {
    const [record] = await this.db
      .select()
      .from(mfaFactors)
      .where(
        orm.and(
          orm.eq(mfaFactors.userId, userId),
          orm.eq(mfaFactors.type, type),
          orm.eq(mfaFactors.status, MfaStatus.PENDING),
        ),
      )
      .limit(1);
    return record;
  }

  async findActiveByUserId(userId: string, type = MfaType.TOTP): Promise<MfaFactor | undefined> {
    const [record] = await this.db
      .select()
      .from(mfaFactors)
      .where(
        orm.and(
          orm.eq(mfaFactors.userId, userId),
          orm.eq(mfaFactors.type, type),
          orm.eq(mfaFactors.status, MfaStatus.ACTIVE),
        ),
      )
      .limit(1);
    return record;
  }

  async create(data: InsertMfaFactor): Promise<{ id: string }> {
    if (data.status === 'pending') {
      await this.db
        .delete(mfaFactors)
        .where(
          orm.and(
            orm.eq(mfaFactors.userId, data.userId),
            orm.eq(mfaFactors.status, MfaStatus.PENDING),
          ),
        );
    }
    const [record] = await this.db.insert(mfaFactors).values(data).returning({ id: mfaFactors.id });
    return { id: record.id };
  }

  async activate(factorId: string): Promise<void> {
    await this.db
      .update(mfaFactors)
      .set({ status: MfaStatus.ACTIVE, updatedAt: new Date() })
      .where(orm.eq(mfaFactors.id, factorId));
  }
}
