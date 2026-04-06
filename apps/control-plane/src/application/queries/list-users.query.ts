import type { Query } from '@/application/core/query';

export class ListUsersQuery implements Query {
  constructor(
    public readonly tenantId: string,
    public readonly query?: string,
    public readonly limit: number = 20,
    public readonly offset: number = 0,
  ) {}
}
