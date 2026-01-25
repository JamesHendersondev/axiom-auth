import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type * as schema from '@/schema';
import { users } from '@/schema';

export class TenantScope {
  constructor(
    private readonly db: PostgresJsDatabase<typeof schema>,
    private readonly tenantId: string,
  ) {}

  async getUsers() {
    return this.db.select().from(users).where(orm.eq(users.tenantId, this.tenantId));
  }
}
