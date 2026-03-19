import type { Command } from '@/application/core/command';

export class InviteUserCommand implements Command {
  constructor(
    public readonly email: string,
    public readonly organizationId: string,
    public readonly roleId: string,
    public readonly inviterId: string,
  ) {}
}
