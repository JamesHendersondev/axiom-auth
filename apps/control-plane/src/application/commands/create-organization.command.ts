import type { Command } from '@/application/core/command';

export class CreateOrganizationCommand implements Command {
  constructor(
    public readonly name: string,
    public readonly slug: string,
    public readonly creatorId: string,
  ) {}
}
