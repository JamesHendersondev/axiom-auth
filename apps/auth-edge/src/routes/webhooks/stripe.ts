import type { SubscriptionStatus } from '@axiom/config';
import { eq, schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { Hono } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { createServices } from '@/lib/services';
import type { HonoContext } from '@/types';

const stripeWebhook = new Hono<HonoContext>();

/**
 * Local middleware for webhooks.
 * Since Stripe doesn't send a Tenant ID header, we initialize services
 * in 'system' mode to allow signature verification.
 */
stripeWebhook.use('*', async (c, next) => {
  const connections = getConnectionsFromEnv(c);
  const services = createServices(connections, {
    authPepper: c.env.AUTH_PEPPER,
    tenantId: 'system', // Default context for system-level events
    redisPrefix: c.env.REDIS_PREFIX,
  });
  c.set('services', services);
  await next();
});

stripeWebhook.post('/', async (c) => {
  const signature = c.req.header('stripe-signature');
  const rawBody = await c.req.text();
  const services = c.get('services');

  if (!signature) {
    throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');
  }

  try {
    await services.stripeService.verifyWebhookSignature(
      rawBody,
      signature,
      c.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    c.get('logger').error({ err }, 'Stripe signature verification failed');
    throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');
  }

  const event = JSON.parse(rawBody);
  const data = event.data.object;

  await services.uof.execute(async (scope) => {
    switch (event.type) {
      case 'checkout.session.completed': {
        const tenantId = data.client_reference_id;
        const stripeCustomerId = data.customer;

        if (tenantId && stripeCustomerId) {
          await scope.db
            .update(schema.tenants)
            .set({ stripeCustomerId })
            .where(eq(schema.tenants.id, tenantId));
        }
        break;
      }

      case 'customer.subscription.updated': {
        const stripeCustomerId = data.customer;
        const status = data.status as SubscriptionStatus;
        const periodEnd = new Date(data.current_period_end * 1000);

        await scope.db
          .update(schema.tenants)
          .set({
            subscriptionStatus: status,
            currentPeriodEnd: periodEnd,
          })
          .where(eq(schema.tenants.stripeCustomerId, stripeCustomerId));
        break;
      }

      case 'customer.subscription.deleted': {
        const stripeCustomerId = data.customer;

        await scope.db
          .update(schema.tenants)
          .set({
            subscriptionStatus: 'canceled' as SubscriptionStatus,
          })
          .where(eq(schema.tenants.stripeCustomerId, stripeCustomerId));
        break;
      }
    }
  });

  return c.get('success')(c, { received: true }, 'BILLING.WEBHOOK_RECEIVED');
});

export default stripeWebhook;
