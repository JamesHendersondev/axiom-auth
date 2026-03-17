import { and, eq, sql } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';

export class OrganizationRepository {
  constructor(
    private readonly db: DatabaseInstance,
    private readonly tenantId: string,
  ) {}

  async create(
    name: string,
    slug: string,
    logoUrl?: string,
  ): Promise<typeof schema.organizations.$inferSelect> {
    const [res] = await this.db
      .insert(schema.organizations)
      .values({
        name,
        slug,
        logoUrl,
        tenantId: this.tenantId,
      })
      .returning();
    return res;
  }
}
