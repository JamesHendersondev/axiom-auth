/** biome-ignore-all lint/security/noSecrets: TESTING: it's not Secret */
/** biome-ignore-all lint/style/useNamingConvention: It's default */

/** biome-ignore-all lint/security/noSecrets: TESTING */
import { StripeService } from '@axiom/core';
import {
  close,
  connect,
  type DatabaseInstance,
  eq,
  getDb,
  insertTenant,
  schema,
} from '@axiom/database';
import { env } from '@axiom/utils/env';
import { assertApiResponse, getTestBindings, mockExecutionContext } from '@axiom/utils/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../index';

describe('Stripe Webhook Integration', () => {
  const testEnv = getTestBindings();
  let db: DatabaseInstance;

  beforeAll(async () => {
    connect(env.DATABASE_URL);

    db = getDb();
  });

  afterAll(async () => {
    await close();
  });

  beforeEach(() => {
    vi.spyOn(StripeService.prototype, 'verifyWebhookSignature').mockResolvedValue(true);
  });

  it('should link a Stripe Customer ID to a Tenant on checkout completion', async () => {
    const tenant = await insertTenant(db);
    const stripeCustomerId = `cus_test_123`;

    const payload = {
      id: 'evt_test_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: tenant.id,
          customer: stripeCustomerId,
        },
      },
    };

    const res = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 't=123,v1=mock',
        },
        body: JSON.stringify(payload),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'BILLING.WEBHOOK_RECEIVED');

    const updatedTenant = await db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenant.id),
    });

    expect(updatedTenant?.stripeCustomerId).toBe(stripeCustomerId);
  });

  it('should be idempotent when receiving the same checkout event twice', async () => {
    const tenant = await insertTenant(db);
    const stripeCustomerId = `cus_idemp_123`;

    const payload = {
      id: 'evt_idemp_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: tenant.id,
          customer: stripeCustomerId,
        },
      },
    };

    const res1 = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'stripe-signature': 'mock' },
        body: JSON.stringify(payload),
      },
      testEnv,
      mockExecutionContext as any,
    );
    expect(res1.status).toBe(200);

    const res2 = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'stripe-signature': 'mock' },
        body: JSON.stringify(payload),
      },
      testEnv,
      mockExecutionContext as any,
    );

    expect(res2.status).toBe(200);

    const finalTenant = await db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenant.id),
    });
    expect(finalTenant?.stripeCustomerId).toBe(stripeCustomerId);
  });

  it('should update subscription status and period end date', async () => {
    const stripeCustomerId = `cus_sub_123`;
    const tenant = await insertTenant(db, { stripeCustomerId });

    const stripeTimestamp = Math.floor(Date.now() / 1000) + 3600;
    const expectedDate = new Date(stripeTimestamp * 1000);

    const payload = {
      id: 'evt_sub_updated',
      type: 'customer.subscription.updated',
      data: {
        object: {
          customer: stripeCustomerId,
          status: 'active',
          current_period_end: stripeTimestamp,
        },
      },
    };

    const res = await app.request(
      '/v1/webhooks/stripe',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'mock',
        },
        body: JSON.stringify(payload),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'BILLING.WEBHOOK_RECEIVED');

    const updatedTenant = await db.query.tenants.findFirst({
      where: eq(schema.tenants.id, tenant.id),
    });

    expect(updatedTenant?.subscriptionStatus).toBe('active');
    expect(Math.floor(updatedTenant!.currentPeriodEnd!.getTime() / 1000)).toBe(
      Math.floor(expectedDate.getTime() / 1000),
    );
  });
});
