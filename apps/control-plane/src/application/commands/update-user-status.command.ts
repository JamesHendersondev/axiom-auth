import type { UserStatus } from '@axiom/config';
import type { Command } from '@/application/core/command';

export class UpdateUserStatusCommand implements Command {
  constructor(
    public readonly userId: string,
    public readonly status: UserStatus,
    public readonly adminId: string,
  ) {}
}
