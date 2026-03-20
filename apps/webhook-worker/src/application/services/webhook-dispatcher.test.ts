import 'reflect-metadata';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WebhookDispatcher } from './webhook-dispatcher.service';
import type { WebhookSignerService } from './webhook-signer.service';

describe('WebhookDispatcher', () => {
  let dispatcher: WebhookDispatcher;
  const mockSigner = {
    sign: vi.fn().mockResolvedValue({ signature: 'mock-sig', timestamp: 12345 }),
  } as unknown as WebhookSignerService;

  beforeEach(() => {
    vi.clearAllMocks();
    dispatcher = new WebhookDispatcher(mockSigner);
  });

  it('should terminate the loop on first successful delivery (2xx)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });

    vi.stubGlobal('fetch', fetchMock);

    await dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should retry until success if initial attempts fail', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true });

    vi.stubGlobal('fetch', fetchMock);

    await dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('should respect the maximum attempt limit', async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    vi.stubGlobal('fetch', fetchMock);

    const promise = dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    await vi.runAllTimersAsync();

    await promise;

    expect(fetchMock).toHaveBeenCalledTimes(5);

    vi.useRealTimers();
  });

  it('should handle network exceptions and continue retrying', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('DNS Timeout'))
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    await dispatcher.dispatch('https://example.com/hook', { data: 'test' }, 'secret');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
