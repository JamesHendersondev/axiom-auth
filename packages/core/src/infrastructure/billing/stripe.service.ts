import { timingSafeEqual } from 'node:crypto';
import { ApiError } from '@axiom/utils';

export class StripeService {
  private matchHash(hash1: string, hash2: string): boolean {
    const one = Buffer.from(hash1);
    const two = Buffer.from(hash2);

    if (one.length !== two.length) return false;

    return timingSafeEqual(one, two);
  }

  async verifyWebhookSignature(rawBody: string, signatureHeader: string, webhookSecret: string) {
    const headerSplit = signatureHeader.split(',');
    const timestamp = headerSplit.find((x) => x.trim().startsWith('t='))?.split('=')[1];
    const hash = headerSplit.find((x) => x.trim().startsWith('v1='))?.split('=')[1];

    if (!timestamp || !hash) throw new ApiError('SYSTEM.STRIPE_INVALID_SIGNATURE');

    const data = new TextEncoder().encode(`${timestamp}.${rawBody}`);

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const sign = await crypto.subtle.sign('HMAC', key, data);

    const hexSign = Array.from(new Uint8Array(sign))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');

    const isMatch = this.matchHash(hash, hexSign);

    return isMatch;
  }
}
