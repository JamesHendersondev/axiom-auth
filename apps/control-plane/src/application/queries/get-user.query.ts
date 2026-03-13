import type { Query } from '@/application/core/query';

export class GetUserQuery implements Query {
  constructor(public readonly id: string) {}
}
