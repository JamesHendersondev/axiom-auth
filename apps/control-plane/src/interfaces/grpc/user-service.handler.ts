import 'reflect-metadata';
import type { UserService } from '@axiom/protos';
import { singleton } from 'tsyringe';
import { GetUserQuery } from '@/application/queries/get-user.query';
import type { QueryBus } from '@/infrastructure/bus/query-bus';

@singleton()
export class UserServiceHandler {
  constructor(private readonly queryBus: QueryBus) {}

  async getUser(request: UserService.GetUserRequest) {
    const query = new GetUserQuery(request.id || '');
    return await this.queryBus.execute(query);
  }
}
