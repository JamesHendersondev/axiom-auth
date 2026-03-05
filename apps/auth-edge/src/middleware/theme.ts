import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loadTenantTheme = async (c: Context<HonoContext>, next: Next) => {
  const services = c.get('services');
  const tenantId = c.get('tenantId');

  if (!services || !tenantId) await next();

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

  const theme = tenant.theme ?? {
    primaryColor: '#000000',
    logoUrl: null,
    companyName: 'Axiom',
  };

  c.set('theme', theme);

  await next();
};
