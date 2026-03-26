import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { agentKeys } from '../schema/index';

export class AgentRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async findByClientId(clientId: string) {
    return await this.db.query.agentKeys.findFirst({
      where: orm.eq(agentKeys.clientId, clientId),
      with: { agents: true },
    });
  }

  async updateLastUsed(keyId: string) {
    const [Updated] = await this.db
      .update(agentKeys)
      .set({ lastUsedAt: new Date() })
      .where(orm.eq(agentKeys.id, keyId))
      .returning();
    return Updated;
  }
}
