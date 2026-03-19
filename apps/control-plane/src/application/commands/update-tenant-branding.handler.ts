import { AxiomEvent } from '@axiom/config';
import { eq, schema, type TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { UpdateTenantBrandingCommand } from '@/application/commands/update-tenant-branding.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class UpdateTenantBrandingHandler implements CommandHandler<
  UpdateTenantBrandingCommand,
  schema.Tenant
> {
  async handle(command: UpdateTenantBrandingCommand, scope: TenantScope): Promise<schema.Tenant> {
    const [res] = await scope.db
      .update(schema.tenants)
      .set({
        theme: command.branding,
      })
      .where(eq(schema.tenants.id, command.tenantId))
      .returning();

    scope.queueEvent(AxiomEvent.TENANT_BRANDING_UPDATED, { tenantId: command.tenantId });

    return res;
  }
}
