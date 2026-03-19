import { AxiomEvent, UserRole } from '@axiom/config';
import type { schema, TenantScope } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { singleton } from 'tsyringe';
import type { CreateOrganizationCommand } from '@/application/commands/create-organization.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class CreateOrganizationHandler implements CommandHandler<
  CreateOrganizationCommand,
  schema.Organization
> {
  async handle(
    command: CreateOrganizationCommand,
    scope: TenantScope,
  ): Promise<schema.Organization> {
    const org = await scope.organizations.create(command.name, command.slug);

    const adminRole = await scope.db.query.roles.findFirst({
      where: (roles, { eq, and }) =>
        and(eq(roles.tenantId, scope.tenantId), eq(roles.role, UserRole.ADMIN)),
    });

    if (!adminRole) {
      throw new ApiError('ORG.ROLE_NOT_FOUND');
    }

    await scope.organizations.addMember(org.id, command.creatorId, adminRole.id);

    scope.queueEvent(AxiomEvent.ORGANIZATION_CREATED, {
      orgId: org.id,
      tenantId: scope.tenantId,
      creatorId: command.creatorId,
    });

    return org;
  }
}
