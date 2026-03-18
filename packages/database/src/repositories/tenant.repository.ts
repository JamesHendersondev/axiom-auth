import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type Tenant, type TenantOauthConfig, tenantOauthConfigs, tenants } from '../schema/index';

export class TenantRepository {
  constructor(readonly db: DatabaseInstance) {}

  async getOauthConfig(tenantId: string, provider: string): Promise<TenantOauthConfig | null> {
    return this.db
      .select()
      .from(tenantOauthConfigs)
      .where(
        orm.and(
          orm.eq(tenantOauthConfigs.tenantId, tenantId),
          orm.eq(tenantOauthConfigs.provider, provider),
          orm.eq(tenantOauthConfigs.isEnabled, true),
        ),
      )
      .limit(1)
      .then((rows) => rows[0] ?? null);
  }

  async getBranding(tenantId: string): Promise<Tenant | null> {
    return await this.db
      .select()
      .from(tenants)
      .where(orm.eq(tenants.id, tenantId))
      .limit(1)
      .then((rows) => rows[0] ?? null);
  }

  async updateBranding(
    tenantId: string,
    theme: {
      primaryColor: string;
      logoUrl: string | null;
      companyName: string;
    },
  ): Promise<Tenant | null> {
    const [updatedTenant] = await this.db
      .update(tenants)
      .set({
        theme: {
          primaryColor: theme.primaryColor,
          logoUrl: theme.logoUrl,
          companyName: theme.companyName,
        },
      })
      .where(orm.eq(tenants.id, tenantId))
      .returning();

    return updatedTenant ?? null;
  }
}
