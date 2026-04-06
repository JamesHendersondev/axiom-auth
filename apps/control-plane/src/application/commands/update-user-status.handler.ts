import { AxiomEvent, UserStatus } from '@axiom/config';
import { eq, schema, type TenantScope } from '@axiom/database';
import { SessionService } from '@axiom/core'; // NEW: Import SessionService
import { ApiError } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import type { CommandHandler } from '@/application/core/command-handler';
import type { UpdateUserStatusCommand } from './update-user-status.command';

@singleton()
export class UpdateUserStatusHandler implements CommandHandler<UpdateUserStatusCommand, void> {
  constructor(@inject(SessionService) private readonly sessionService: SessionService) {}

  async handle(command: UpdateUserStatusCommand, scope: TenantScope): Promise<void> {
    const user = await scope.users.findById(command.userId);
    if (!user) {
      throw new ApiError('AUTH.USER_NOT_FOUND');
    }

    await scope.db
      .update(schema.users)
      .set({
        status: command.status,
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, command.userId));

    if (command.status === UserStatus.BANNED) {
      await this.sessionService.revokeAllUserSessions(command.userId);

      scope.queueEvent(AxiomEvent.SECURITY_ALERT, {
        userId: command.userId,
        reason: 'USER_BANNED',
        adminId: command.adminId,
        timestamp: new Date().toISOString(),
      });
    }
  }
}
