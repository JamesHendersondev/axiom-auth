import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type InsertTenantWebhooks, type TenantWebhooks, tenantWebhooks } from '../schema/webhooks';

export class WebhookRepository {
  constructor(private readonly db: DatabaseInstance) {}

  async create(params: InsertTenantWebhooks): Promise<TenantWebhooks> {
    const [res] = await this.db.insert(tenantWebhooks).values(params).returning();
    return res;
  }

  async findByTenant(tenantId: string): Promise<TenantWebhooks> {
    const [res] = await this.db
      .select()
      .from(tenantWebhooks)
      .where(orm.eq(tenantWebhooks.tenantId, tenantId));
    return res;
  }

  async findAllByEvent(tenantId: string, eventName: string): Promise<TenantWebhooks> {
    const [res] = await this.db
      .select()
      .from(tenantWebhooks)
      .where(
        orm.and(
          orm.eq(tenantWebhooks.tenantId, tenantId),
          orm.sql`${tenantWebhooks.eventSubscriptions} @> ${JSON.stringify([eventName])}::jsonb`,
        ),
      );
    return res;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(tenantWebhooks).where(orm.eq(tenantWebhooks.id, id));
  }
}
