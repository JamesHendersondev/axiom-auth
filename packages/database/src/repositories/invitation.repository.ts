import { and, eq, gt, type InferInsertModel } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';

type OrgInviteType = InferInsertModel<typeof schema.organizationInvitations>;

export class InvitationRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async create(params: OrgInviteType): Promise<OrgInviteType> {
    const [res] = await this.db.insert(schema.organizationInvitations).values(params).returning();
    return res;
  }

  async findByToken(token: string): Promise<OrgInviteType | null> {
    const result = await this.db
      .select()
      .from(schema.organizationInvitations)
      .where(
        and(
          eq(schema.organizationInvitations.token, token),
          eq(schema.organizationInvitations.tenantId, this.tenantId),
          gt(schema.organizationInvitations.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return result[0] ?? null;
  }

  async delete(inviteId: string): Promise<void> {
    await this.db
      .delete(schema.organizationInvitations)
      .where(eq(schema.organizationInvitations.id, inviteId));
  }
}
