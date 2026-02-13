import { and, desc, eq, or } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '../schema';
import { keys } from '../schema';
import type { TenantScope } from '../tenant-access';
import type { UnitOfWork } from '../unit-of-work';

export type KeyRecord = typeof keys.$inferSelect;

export class KeyRepository {
  constructor(
    private readonly db: PostgresJsDatabase<typeof schema>,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async create(data: typeof keys.$inferInsert): Promise<{ kid: string }> {
    const [{ id }] = await this.db.insert(keys).values(data).returning({ id: keys.id });

    return { kid: id };
  }

  async findById(id: string): Promise<KeyRecord | undefined> {
    const result = await this.db
      .select()
      .from(keys)
      .where(
        and(
          eq(keys.id, id),
          or(eq(keys.status, 'active'), eq(keys.status, 'standby'), eq(keys.status, 'retired')),
        ),
      )
      .limit(1);
    return result[0];
  }

  async findActiveKey(recordKey?: string): Promise<KeyRecord | undefined> {
    if (recordKey) {
      const result = await this.db
        .select()
        .from(keys)
        .where(and(eq(keys.status, 'active'), eq(keys.id, recordKey)));
      return result[0];
    }
    const result = await this.db
      .select()
      .from(keys)
      .where(eq(keys.status, 'active'))
      .orderBy(desc(keys.createdAt))
      .limit(1);
    return result[0];
  }

  async findAllPublicKeys(): Promise<string[]> {
    const result = await this.db
      .select({ publicKey: keys.publicKey })
      .from(keys)
      .where(or(eq(keys.status, 'active'), eq(keys.status, 'standby')))
      .orderBy(desc(keys.createdAt));

    return result.map((r) => r.publicKey);
  }

  async updateStatus(id: string, status: 'active' | 'standby' | 'retired'): Promise<KeyRecord> {
    const result = await this.db.update(keys).set({ status }).where(eq(keys.id, id)).returning();

    return result[0];
  }

  async rotateKey(
    this: KeyRepository & { unitOfWork: UnitOfWork },
    data: typeof keys.$inferInsert,
    oldKeyId: string,
  ): Promise<KeyRecord> {
    return await this.unitOfWork.execute(async (scope: TenantScope) => {
      await scope.db.update(keys).set({ status: 'retired' }).where(eq(keys.status, 'standby'));

      await scope.db.update(keys).set({ status: 'standby' }).where(eq(keys.id, oldKeyId));

      return (await scope.db.insert(keys).values(data).returning())[0];
    });
  }
}
