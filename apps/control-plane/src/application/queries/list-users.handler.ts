import { sql, type UnitOfWork } from '@axiom/database';
import type { UserService } from '@axiom/protos';
import { inject, singleton } from 'tsyringe';
import type { QueryHandler } from '@/application/core/query-handler';
import type { ListUsersQuery } from './list-users.query';

@singleton()
export class ListUsersHandler implements QueryHandler<
  ListUsersQuery,
  UserService.ListUsersResponse
> {
  constructor(@inject('UnitOfWork') private readonly uow: UnitOfWork) {}

  async handle(query: ListUsersQuery): Promise<UserService.ListUsersResponse> {
    return await this.uow.execute(async (scope) => {
      const searchFilter = query.query ? sql`email ILIKE ${`%${query.query}%`}` : undefined;

      const users = await scope.db.query.users.findMany({
        where: (u, { and, eq }) => and(eq(u.tenantId, scope.tenantId), searchFilter),
        limit: query.limit,
        offset: query.offset,
        orderBy: (u, { asc }) => [asc(u.email)],
      });

      return {
        users: users.map((user) => ({
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
          tenantId: user.tenantId,
        })),
        totalCount: users.length,
      };
    });
  }
}
