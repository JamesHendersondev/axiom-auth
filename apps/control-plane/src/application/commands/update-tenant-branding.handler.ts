import type { TenantScope } from '@axiom/database';
import { eq, schema } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { UpdateTenantBrandingCommand } from '@/application/commands/update-tenant-branding.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class UpdateTenantBrandingHandler implements CommandHandler<
  UpdateTenantBrandingCommand,
  typeof schema.tenants.$inferSelect
> {
  async handle(
    command: UpdateTenantBrandingCommand,
    scope: TenantScope,
  ): Promise<typeof schema.tenants.$inferSelect> {
    const [res] = await scope.db
      .update(schema.tenants)
      .set({
        theme: command.branding,
      })
      .where(eq(schema.tenants.id, command.tenantId))
      .returning();

    scope.queueEvent('TENANT.BRANDING_UPDATED', { tenantId: command.tenantId });

    return res;
  }
}
