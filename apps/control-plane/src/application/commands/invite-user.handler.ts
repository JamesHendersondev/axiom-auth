import { randomBytes } from 'node:crypto';
import { AxiomEvent } from '@axiom/config';
import type { schema, TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { InviteUserCommand } from '@/application/commands/invite-user.command';
import type { CommandHandler } from '@/application/core/command-handler';

@singleton()
export class InviteUserHandler implements CommandHandler<
  InviteUserCommand,
  schema.OrganizationInvitation
> {
  async handle(
    command: InviteUserCommand,
    scope: TenantScope,
  ): Promise<schema.OrganizationInvitation> {
    const token = randomBytes(32).toString('hex');
    const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const res = await scope.invitations.create({
      email: command.email,
      invitedBy: command.inviterId,
      roleId: command.roleId,
      organizationId: command.organizationId,
      expiresAt: expiryDate,
      token,
      tenantId: scope.tenantId,
    });

    scope.queueEvent(AxiomEvent.ORG_INVITE_CREATED, { email: res.email, token: res.token });

    return res;
  }
}
