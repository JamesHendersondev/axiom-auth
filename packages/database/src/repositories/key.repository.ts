import { and, desc, eq, or } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';
import type { TenantScope } from '../tenant-access';
import type { UnitOfWork } from '../unit-of-work';

export type KeyRecord = typeof schema.keys.$inferSelect;

export class KeyRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly unitOfWork?: UnitOfWork,
  ) {}

  async create(data: typeof schema.keys.$inferInsert): Promise<{ kid: string }> {
    const [{ id }] = await this.db
      .insert(schema.keys)
      .values(data)
      .returning({ id: schema.keys.id });

    return { kid: id };
  }

  async findById(id: string): Promise<KeyRecord | undefined> {
    const result = await this.db
      .select()
      .from(schema.keys)
      .where(
        and(
          eq(schema.keys.id, id),
          or(
            eq(schema.keys.status, 'active'),
            eq(schema.keys.status, 'standby'),
            eq(schema.keys.status, 'retired'),
          ),
        ),
      )
      .limit(1);
    return result[0];
  }

  async findActiveKey(recordKey?: string): Promise<KeyRecord | undefined> {
    if (recordKey) {
      const result = await this.db
        .select()
        .from(schema.keys)
        .where(and(eq(schema.keys.status, 'active'), eq(schema.keys.id, recordKey)));
      return result[0];
    }
    const result = await this.db
      .select()
      .from(schema.keys)
      .where(eq(schema.keys.status, 'active'))
      .orderBy(desc(schema.keys.createdAt))
      .limit(1);
    return result[0];
  }

  async findAllPublicKeys(): Promise<string[]> {
    const result = await this.db
      .select({ publicKey: schema.keys.publicKey })
      .from(schema.keys)
      .where(or(eq(schema.keys.status, 'active'), eq(schema.keys.status, 'standby')))
      .orderBy(desc(schema.keys.createdAt));

    return result.map((r: { publicKey: string }) => r.publicKey);
  }

  async updateStatus(id: string, status: 'active' | 'standby' | 'retired'): Promise<KeyRecord> {
    const result = await this.db
      .update(schema.keys)
      .set({ status })
      .where(eq(schema.keys.id, id))
      .returning();

    return result[0];
  }

  async rotateKey(
    this: KeyRepository & { unitOfWork: UnitOfWork },
    data: typeof schema.keys.$inferInsert,
    oldKeyId: string,
  ): Promise<KeyRecord> {
    return await this.unitOfWork.execute(async (scope: TenantScope) => {
      await scope.db
        .update(schema.keys)
        .set({ status: 'retired' })
        .where(eq(schema.keys.status, 'standby'));

      await scope.db
        .update(schema.keys)
        .set({ status: 'standby' })
        .where(eq(schema.keys.id, oldKeyId));

      return (await scope.db.insert(schema.keys).values(data).returning())[0];
    });
  }
}
