import type { Command } from '@/application/core/command';

export class UpdateTenantBrandingCommand implements Command {
  constructor(
    readonly tenantId: string,
    readonly branding: {
      primaryColor: string;
      logoUrl: string | null;
      companyName: string;
    },
  ) {}
}
