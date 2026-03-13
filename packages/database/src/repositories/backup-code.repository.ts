import { and, eq, isNull } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';

export class BackupCodeRepository {
  constructor(private readonly db: DatabaseInstance) {}

  async create(codeHash: string, userId: string): Promise<void> {
    await this.db.insert(schema.backupCodes).values({ userId, codeHash });
  }

  async findUnused(userId: string) {
    return this.db
      .select()
      .from(schema.backupCodes)
      .where(and(eq(schema.backupCodes.userId, userId), isNull(schema.backupCodes.usedAt)));
  }

  async markUsed(codeId: string): Promise<void> {
    await this.db
      .update(schema.backupCodes)
      .set({ usedAt: new Date() })
      .where(eq(schema.backupCodes.id, codeId));
  }
}
