import { and, eq } from 'drizzle-orm';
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

  async findById(orgId: string): Promise<typeof schema.organizations.$inferSelect | undefined> {
    const res = await this.db
      .select()
      .from(schema.organizations)
      .where(
        and(eq(schema.organizations.id, orgId), eq(schema.organizations.tenantId, this.tenantId)),
      )
      .limit(1);

    return res[0];
  }

  async addMember(
    organizationId: string,
    userId: string,
    roleId: string,
  ): Promise<typeof schema.organizationMembers.$inferSelect> {
    const [res] = await this.db
      .insert(schema.organizationMembers)
      .values({
        organizationId,
        userId,
        roleId,
      })
      .returning();
    return res;
  }

  async getMemberPermissions(organizationId: string, userId: string): Promise<string[]> {
    const rows = await this.db
      .select({ key: schema.permissions.key })
      .from(schema.organizationMembers)
      .innerJoin(schema.roles, eq(schema.organizationMembers.roleId, schema.roles.id))
      .innerJoin(schema.rolePermissions, eq(schema.rolePermissions.roleId, schema.roles.id))
      .innerJoin(schema.permissions, eq(schema.rolePermissions.permissionId, schema.permissions.id))
      .where(
        and(
          eq(schema.organizationMembers.organizationId, organizationId),
          eq(schema.organizationMembers.userId, userId),
        ),
      );

    return [...new Set(rows.map((r) => r.key))];
  }
}
