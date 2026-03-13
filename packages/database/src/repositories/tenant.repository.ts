import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import * as schema from '../schema';

export class TenantRepository {
  constructor(readonly db: DatabaseInstance) {}

  async getOauthConfig(tenantId: string, provider: string) {
    return this.db
      .select()
      .from(schema.tenantOauthConfigs)
      .where(
        orm.and(
          orm.eq(schema.tenantOauthConfigs.tenantId, tenantId),
          orm.eq(schema.tenantOauthConfigs.provider, provider),
          orm.eq(schema.tenantOauthConfigs.isEnabled, true),
        ),
      )
      .limit(1)
      .then((rows: (typeof schema.tenantOauthConfigs.$inferSelect)[]) => rows[0] ?? null);
  }

  async getBranding(tenantId: string) {
    return await this.db
      .select()
      .from(schema.tenants)
      .where(orm.eq(schema.tenants.id, tenantId))
      .limit(1)
      .then((rows: (typeof schema.tenants.$inferSelect)[]) => rows[0] ?? null);
  }

  async updateBranding(
    tenantId: string,
    theme: {
      primaryColor: string;
      logoUrl: string | null;
      companyName: string;
    },
  ) {
    const [updatedTenant] = await this.db
      .update(schema.tenants)
      .set({
        theme: {
          primaryColor: theme.primaryColor,
          logoUrl: theme.logoUrl,
          companyName: theme.companyName,
        },
      })
      .where(orm.eq(schema.tenants.id, tenantId))
      .returning();

    return updatedTenant ?? null;
  }
}
