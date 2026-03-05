import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loadTenantTheme = async (c: Context<HonoContext>, next: Next) => {
  const services = c.get('services');
  const tenantId = c.get('tenantId');

  const tenant = await services.uof.execute(async (scope) => {
    const theme = await scope.tenants.getBranding(tenantId);

    if (!theme.theme) {
      return await scope.tenants.updateBranding(tenantId, {
        primaryColor: '#000000',
        logoUrl: null,
        companyName: 'Axiom',
      });
    }
    return theme;
  });

  c.set('theme', {
    primaryColor: tenant.theme.primaryColor,
    logoUrl: tenant.theme.logoUrl,
    companyName: tenant.theme.companyName,
  });

  await next();
};
