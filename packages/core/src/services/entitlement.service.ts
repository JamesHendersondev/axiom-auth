import { eq, schema, sql, type TenantScope, type UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';

export class EntitlementService {
  // biome-ignore lint/style/useNamingConvention: Default limits
  private readonly FREE_TIER_LIMITS = {
    maxUsers: 5,
    maxOrgs: 3,
  };

  constructor(private readonly unitOfWork: UnitOfWork) {}

  private async getPlanLimits(scope: TenantScope, tenantId: string) {
    const tenant = await scope.db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenantId),
    });

    if (!tenant) throw new ApiError('TENANT.NOT_FOUND');

    if (!tenant.planId) {
      return this.FREE_TIER_LIMITS;
    }

    const plan = await scope.db.query.plans.findFirst({
      where: eq(schema.plans.id, tenant.planId),
    });

    return plan?.limits ?? this.FREE_TIER_LIMITS;
  }

  async canAddUser(tenantId: string): Promise<boolean> {
    return this.unitOfWork.execute(async (scope) => {
      const limits = await this.getPlanLimits(scope, tenantId);

      const [result] = await scope.db
        .select({ count: sql<number>`count(*)` })
        .from(schema.users)
        .where(eq(schema.users.tenantId, tenantId));

      const currentCount = Number(result?.count ?? 0);

      return currentCount + 1 <= limits.maxUsers;
    });
  }

  async canCreateOrganization(tenantId: string): Promise<boolean> {
    return this.unitOfWork.execute(async (scope) => {
      const limits = await this.getPlanLimits(scope, tenantId);

      const [result] = await scope.db
        .select({ count: sql<number>`count(*)` })
        .from(schema.organizations)
        .where(eq(schema.organizations.tenantId, tenantId));

      const currentCount = Number(result?.count ?? 0);

      return currentCount + 1 <= limits.maxOrgs;
    });
  }
}
