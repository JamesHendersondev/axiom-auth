/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */
import type { Query } from '@/application/core/query';

export interface QueryHandler<Q extends Query, R = any> {
  handle(Query: Q): Promise<R>;
}

export type QueryHandlerClass<Q extends Query, R> = new (...args: any[]) => QueryHandler<Q, R>;
