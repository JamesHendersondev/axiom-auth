import type { Command } from '@/application/core/command';

export class CreateTenantCommand implements Command {
  constructor(
    public readonly slug: string,
    public readonly name: string,
  ) {}
}
