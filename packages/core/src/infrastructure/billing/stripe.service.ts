/** biome-ignore-all lint/style/useNamingConvention: required */
import { timingSafeEqual } from 'node:crypto';
import { ApiError } from '@axiom/utils';

interface StripePortalSession {
  id: string;
  object: 'billing_portal.session';
  url: string;
  customer: string;
  return_url: string;
}

export class StripeService {
  private safeEqual(a: string, b: string): boolean {
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    return ba.length === bb.length && timingSafeEqual(ba, bb);
  }
  private encode(s: string) {
    return new TextEncoder().encode(s);
  }

  async verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string,
    webhookSecret: string,
  ): Promise<boolean> {
    const parts = Object.fromEntries(
      signatureHeader.split(',').map((p) => p.trim().split('=') as [string, string]),
    );

    const { t: timestamp, v1: hash } = parts;
    if (!timestamp || !hash) throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');

    const key = await crypto.subtle.importKey(
      'raw',
      this.encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const signature = await crypto.subtle.sign('HMAC', key, this.encode(`${timestamp}.${rawBody}`));

    const hexSignature = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    return this.safeEqual(hash, hexSignature);
  }

  async createPortalSession(
    stripeCustomerId: string,
    returnUrl: string,
    stripeSecretKey: string,
  ): Promise<string> {
    const res = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Bearer ${stripeSecretKey}`,
      },
      body: new URLSearchParams({ customer: stripeCustomerId, return_url: returnUrl }),
    });

    if (!res.ok) throw new ApiError('SYSTEM.STRIPE_PORTAL_SESSION_FAILED');

    const data = (await res.json()) as StripePortalSession;

    return data.url;
  }
}
