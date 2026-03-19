import { and, eq, gt } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import {
  type InsertOrganizationInvitation,
  type OrganizationInvitation,
  organizationInvitations,
} from '../schema/index';

export class InvitationRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async create(params: InsertOrganizationInvitation): Promise<OrganizationInvitation> {
    const [res] = await this.db.insert(organizationInvitations).values(params).returning();
    return res;
  }

  async findByToken(token: string): Promise<OrganizationInvitation | null> {
    const result = await this.db
      .select()
      .from(organizationInvitations)
      .where(
        and(
          eq(organizationInvitations.token, token),
          eq(organizationInvitations.tenantId, this.tenantId),
          gt(organizationInvitations.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return result[0] ?? null;
  }

  async delete(inviteId: string): Promise<void> {
    await this.db.delete(organizationInvitations).where(eq(organizationInvitations.id, inviteId));
  }
}
