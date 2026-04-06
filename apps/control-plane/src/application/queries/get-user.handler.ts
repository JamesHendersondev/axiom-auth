import type { UnitOfWork } from '@axiom/database';
import type { UserService } from '@axiom/protos';
import { ApiError } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import type { QueryHandler } from '@/application/core/query-handler';
import type { GetUserQuery } from './get-user.query';

@singleton()
export class GetUserHandler implements QueryHandler<GetUserQuery, UserService.UserResponse> {
  constructor(@inject('UnitOfWork') private readonly uow: UnitOfWork) {}

  async handle(query: GetUserQuery): Promise<UserService.UserResponse> {
    return await this.uow.execute(async (scope) => {
      const user = await scope.users.findById(query.id);
      if (!user) {
        throw new ApiError('AUTH.USER_NOT_FOUND');
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name ?? undefined,
        role: user.role,
        tenantId: user.tenantId,
      };
    });
  }
}
