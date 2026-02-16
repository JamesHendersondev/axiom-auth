import { and, eq, isNull } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../schema';
import { backupCodes } from '../schema';

export class BackupCodeRepository {
  constructor(private readonly db: PostgresJsDatabase<typeof schema>) {}

  async create(codeHash: string, userId: string): Promise<void> {
    await this.db.insert(backupCodes).values({ userId, codeHash });
  }

  async findUnused(userId: string) {
    return this.db
      .select()
      .from(backupCodes)
      .where(and(eq(backupCodes.userId, userId), isNull(backupCodes.usedAt)));
  }

  async markUsed(codeId: string): Promise<void> {
    await this.db.update(backupCodes).set({ usedAt: new Date() }).where(eq(backupCodes.id, codeId));
  }
}
