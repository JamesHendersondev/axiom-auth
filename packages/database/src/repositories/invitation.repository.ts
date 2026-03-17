import { and, eq, gt, type InferInsertModel } from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';

export class KeyRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async create(
    params: InferInsertModel<typeof schema.organizationInvitations>,
  ): Promise<InferInsertModel<typeof schema.organizationInvitations>> {
    const [res] = await this.db.insert(schema.organizationInvitations).values(params).returning();
    return res;
  }
}
