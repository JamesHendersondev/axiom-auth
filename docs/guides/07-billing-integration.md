# Billing Integration & Plan Management

## 1. Overview

Axiom uses Stripe for subscription management. We follow a "Local Cache" pattern where Stripe's state is synchronized to our `tenants` table via webhooks to allow for zero-latency entitlement checks.

## 2. The Plan Mapping Logic

The system relies on the `plans` table to map Stripe products to internal feature limits.

- **`stripe_price_id`**: This must exactly match the API ID found in the Stripe Dashboard (e.g., `price_H5vVESU6jVvL`).
- **`limits`**: A JSONB object defining the "powers" granted by this plan.
  - `maxUsers`: Integer.
  - `maxOrgs`: Integer.

## 3. Adding a New Plan

To add a new commercial tier to Axiom:

1. Create the Product and Price in the [Stripe Dashboard](https://dashboard.stripe.com).
2. Copy the **Price ID**.
3. Execute an `INSERT` statement into the `plans` table (see SQL template below).

## 4. Webhook Synchronization

Our Edge worker listens for events at `/v1/webhooks/stripe`.

| Event                           | Action                                                                             |
| :------------------------------ | :--------------------------------------------------------------------------------- |
| `checkout.session.completed`    | Links the `stripe_customer_id` to our `tenant_id` using the `client_reference_id`. |
| `customer.subscription.updated` | Updates the `subscription_status` and `current_period_end`.                        |
| `customer.subscription.deleted` | Reverts the tenant to the default "Free" limits.                                   |

## 5. Security Note

The Webhook endpoint is public. Signature verification is enforced using the `STRIPE_WEBHOOK_SECRET`. If signatures fail, the system returns a `400 Bad Request` and logs a `STRIPE_INVALID_SIGNATURE` error.
