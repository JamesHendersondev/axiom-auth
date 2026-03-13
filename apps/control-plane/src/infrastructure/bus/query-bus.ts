/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import { ApiError } from '@axiom/utils';
import type { Query, QueryClass } from '@/application/core/query';
import type { QueryHandlerClass } from '@/application/core/query-handler';
import 'reflect-metadata';
import { container, singleton } from 'tsyringe';

@singleton()
export class QueryBus {
  private readonly registry = new Map<QueryClass<any>, QueryHandlerClass<any, any>>();

  register<T extends Query, R>(query: QueryClass<T>, queryHandler: QueryHandlerClass<T, R>) {
    this.registry.set(query, queryHandler);
  }

  async execute<Q extends Query, R>(query: Q): Promise<R> {
    const handlerClass = this.registry.get(query.constructor as QueryClass<Q>);

    if (!handlerClass)
      throw new ApiError(
        'SYSTEM.INTERNAL_ERROR',
        `No query handler registered for query: ${query.constructor.name}`,
      );

    const handler = container.resolve(handlerClass);

    return await handler.handle(query);
  }
}
