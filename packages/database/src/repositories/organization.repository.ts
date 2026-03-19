import type { Permission } from '@axiom/config';
import { and, eq } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import {
  type Organization,
  type OrganizationMember,
  organizationMembers,
  organizations,
  permissions,
  rolePermissions,
  roles,
} from '../schema/index';

export class OrganizationRepository {
  constructor(
    private readonly db: DatabaseInstance,
    private readonly tenantId: string,
  ) {}

  async create(name: string, slug: string, logoUrl?: string): Promise<Organization> {
    const [res] = await this.db
      .insert(organizations)
      .values({
        name,
        slug,
        logoUrl,
        tenantId: this.tenantId,
      })
      .returning();
    return res;
  }

  async findById(orgId: string): Promise<Organization | undefined> {
    const res = await this.db
      .select()
      .from(organizations)
      .where(and(eq(organizations.id, orgId), eq(organizations.tenantId, this.tenantId)))
      .limit(1);

    return res[0];
  }

  async addMember(
    organizationId: string,
    userId: string,
    roleId: string,
  ): Promise<OrganizationMember> {
    const [res] = await this.db
      .insert(organizationMembers)
      .values({
        organizationId,
        userId,
        roleId,
      })
      .returning();
    return res;
  }

  async getMemberPermissions(organizationId: string, userId: string): Promise<Permission[]> {
    const rows = await this.db
      .select({ key: permissions.key })
      .from(organizationMembers)
      .innerJoin(roles, eq(organizationMembers.roleId, roles.id))
      .innerJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.userId, userId),
        ),
      );

    return [...new Set(rows.map((r) => r.key as Permission))];
  }
}
