import * as orm from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../schema';

export class TenantRepository {
  constructor(readonly db: PostgresJsDatabase<typeof schema>) {}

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
      .then((rows) => rows[0] ?? null);
  }

  async getBranding(tenantId: string) {
    return this.db
      .select()
      .from(schema.tenants)
      .where(orm.eq(schema.tenants.id, tenantId))
      .limit(1)
      .then((rows) => rows[0] ?? null);
  }
}
