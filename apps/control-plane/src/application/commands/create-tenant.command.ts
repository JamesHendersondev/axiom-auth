import type { Command } from '@/application/core/command';

export class CreateTenantCommand implements Command {
  constructor(
    public readonly name: string,
    public readonly slug: string,
  ) {}
}
