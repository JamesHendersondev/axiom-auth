import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import requireAuth from '@/middleware/auth';
import { getValidHeaders } from '@/middleware/validation';
import type { AuthHeadersType } from '@/schemas/auth';
import type { HonoContext } from '@/types';

const billingRoute = new Hono<HonoContext>();

billingRoute.post('/portal', requireAuth, async (c) => {
  const services = c.get('services');
  const headers = getValidHeaders<AuthHeadersType>(c);
  const tenantId = headers['x-tenant-id'];

  const tenant = await services.uof.execute(async (scope) => {
    return await scope.db.query.tenants.findFirst({
      where: (tenants, { eq }) => eq(tenants.id, tenantId),
    });
  });

  if (!tenant?.stripeCustomerId) {
    throw new ApiError(
      'SYSTEM.INVALID_REQUEST_BODY',
      'No billing profile found. Please complete a checkout first.',
    );
  }

  const returnUrl = c.req.header('referer') || 'https://console.axiom.com/dashboard';

  try {
    const portalUrl = await services.stripeService.createPortalSession(
      tenant.stripeCustomerId,
      returnUrl,
      c.env.STRIPE_SECRET_KEY,
    );

    return c.get('success')(c, { url: portalUrl }, 'BILLING.PORTAL_SESSION_CREATED');
  } catch (error) {
    c.get('logger').error({ err: error, tenantId }, 'Failed to create Stripe portal session');
    throw new ApiError('SYSTEM.INTERNAL_ERROR', 'Could not initialize billing portal.');
  }
});

export default billingRoute;
