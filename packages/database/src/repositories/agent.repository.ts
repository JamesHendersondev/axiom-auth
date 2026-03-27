import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type AgentKeys, type Agents, agentKeys } from '../schema/agents';

export class AgentRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async findByClientId(clientId: string) {
    const result = await this.db.query.agentKeys.findFirst({
      where: orm.eq(agentKeys.clientId, clientId),
      with: {
        agent: true,
      },
    });

    return result as (AgentKeys & { agent: Agents }) | null;
  }

  async updateLastUsed(keyId: string) {
    const [updated] = await this.db
      .update(agentKeys)
      .set({ lastUsedAt: new Date() })
      .where(orm.eq(agentKeys.id, keyId))
      .returning();
    return updated;
  }
}
