import { MfaStatus, MfaType } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';
import type { UnitOfWork } from '../unit-of-work';

export class MfaRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async findPendingByUserId(userId: string, type = MfaType.TOTP) {
    const [record] = await this.db
      .select()
      .from(schema.mfaFactors)
      .where(
        orm.and(
          orm.eq(schema.mfaFactors.userId, userId),
          orm.eq(schema.mfaFactors.type, type),
          orm.eq(schema.mfaFactors.status, MfaStatus.PENDING),
        ),
      )
      .limit(1);
    return record;
  }

  async findActiveByUserId(userId: string, type = MfaType.TOTP) {
    const [record] = await this.db
      .select()
      .from(schema.mfaFactors)
      .where(
        orm.and(
          orm.eq(schema.mfaFactors.userId, userId),
          orm.eq(schema.mfaFactors.type, type),
          orm.eq(schema.mfaFactors.status, MfaStatus.ACTIVE),
        ),
      )
      .limit(1);
    return record;
  }

  async create(data: typeof schema.mfaFactors.$inferInsert) {
    if (data.status === 'pending') {
      await this.db
        .delete(schema.mfaFactors)
        .where(
          orm.and(
            orm.eq(schema.mfaFactors.userId, data.userId),
            orm.eq(schema.mfaFactors.status, MfaStatus.PENDING),
          ),
        );
    }
    const [record] = await this.db
      .insert(schema.mfaFactors)
      .values(data)
      .returning({ id: schema.mfaFactors.id });
    return { id: record.id };
  }

  async activate(factorId: string) {
    await this.db
      .update(schema.mfaFactors)
      .set({ status: MfaStatus.ACTIVE, updatedAt: new Date() })
      .where(orm.eq(schema.mfaFactors.id, factorId));
  }
}
