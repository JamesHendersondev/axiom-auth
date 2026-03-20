import 'reflect-metadata';
import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { WebhookSignerService } from './webhook-signer.service';

describe('WebhookSignerService', () => {
  const service = new WebhookSignerService();
  const secret = 'test-secret-key';
  const payload = { event: 'user.created', id: '123' };

  it('should generate a valid HMAC-SHA256 signature', async () => {
    const fixedTimestamp = 1710946800;
    vi.useFakeTimers();
    vi.setSystemTime(new Date(fixedTimestamp * 1000));

    const { signature, timestamp } = await service.sign(payload, secret);

    const expectedRaw = `${fixedTimestamp}.${JSON.stringify(payload)}`;
    const expectedHmac = createHmac('sha256', secret).update(expectedRaw).digest('hex');

    expect(timestamp).toBe(fixedTimestamp);
    expect(signature).toBe(expectedHmac);

    vi.useRealTimers();
  });

  it('should produce different signatures for different secrets', async () => {
    const res1 = await service.sign(payload, 'secret-1');
    const res2 = await service.sign(payload, 'secret-2');

    expect(res1.signature).not.toBe(res2.signature);
  });
});
