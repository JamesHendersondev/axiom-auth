import type { Command } from '../core/command';

export class InitiateExportCommand implements Command {
  constructor(
    readonly tenantId: string,
    readonly requestorId: string,
  ) {}
}
