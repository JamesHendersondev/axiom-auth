import { desc, eq, or } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '@/schema';
import { keys } from '@/schema';

export interface KeyRecord {
  id: string;
  publicKey: string;
  privateKey: string;
  status: string;
  createdAt: Date;
}

export class KeyRepository {
  constructor(private readonly db: PostgresJsDatabase<typeof schema>) {}

  async create(data: typeof keys.$inferInsert): Promise<void> {
    await this.db.insert(keys).values(data);
  }

  async findById(id: string): Promise<KeyRecord | undefined> {
    const result = await this.db.select().from(keys).where(eq(keys.id, id)).limit(1);
    return result[0];
  }

  async findActiveKey(): Promise<KeyRecord | undefined> {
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
    const result = await this.db.update(keys).set({ status }).where(eq(keys.id, id));

    return result[0];
  }
}
