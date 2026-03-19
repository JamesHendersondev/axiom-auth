import { AxiomEvent } from '@axiom/config';
import { schema, type TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class CreateTenantHandler implements CommandHandler<CreateTenantCommand, schema.Tenant> {
  async handle(command: CreateTenantCommand, scope: TenantScope): Promise<schema.Tenant> {
    const [res] = await scope.db
      .insert(schema.tenants)
      .values({
        name: command.name,
        slug: command.slug,
      })
      .returning();

    scope.queueEvent(AxiomEvent.TENANT_CREATED, { tenantId: res.id, slug: res.slug });

    return res;
  }
}
