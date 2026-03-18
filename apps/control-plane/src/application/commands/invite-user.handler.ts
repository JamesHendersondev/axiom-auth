import { randomBytes } from 'node:crypto';
import type { InferInsertModel, schema, TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { InviteUserCommand } from '@/application/commands/invite-user.command';
import type { CommandHandler } from '@/application/core/command-handler';

type OrgInviteType = InferInsertModel<typeof schema.organizationInvitations>;

@singleton()
export class InviteUserHandler implements CommandHandler<InviteUserCommand, OrgInviteType> {
  async handle(command: InviteUserCommand, scope: TenantScope): Promise<OrgInviteType> {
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

    scope.queueEvent('ORG_INVITE.CREATED', { email: res.email, token: res.token });

    return res;
  }
}
