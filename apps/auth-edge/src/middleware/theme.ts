import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loadTenantTheme = async (c: Context<HonoContext>, next: Next) => {
  const services = c.get('services');
  const tenantId = c.get('tenantId');

  if (!services || !tenantId) {
    return await next();
  }

  const tenant = await services.uof.execute(async (scope) => {
    const tenantRecord = await scope.tenants.getBranding(tenantId);

    if (!tenantRecord) {
      return null;
    }

    if (!tenantRecord.theme) {
      return await scope.tenants.updateBranding(tenantId, {
        primaryColor: '#000000',
        logoUrl: null,
        companyName: 'Axiom',
      });
    }

    return tenantRecord;
  });

  const theme = tenant?.theme ?? {
    primaryColor: '#000000',
    logoUrl: null,
    companyName: 'Axiom',
  };

  c.set('theme', theme);

  return await next();
};
