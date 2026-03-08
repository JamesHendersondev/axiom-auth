/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import { singleton } from 'tsyringe';
import type { QueryHandler } from '@/application/core/query-handler';
import type { GetUserQuery } from './get-user.query';

@singleton()
export class GetUserHandler implements QueryHandler<GetUserQuery, any> {
  async handle(query: GetUserQuery) {
    return {
      id: query.id,
      email: 'hi@axiom.com',
      name: 'Hi',
      role: 'hi',
      tenantId: 'hi',
    };
  }
}
