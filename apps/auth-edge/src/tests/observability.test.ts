import { close, connect, schema } from '@axiom/database';
import { getTestBindings } from '@axiom/utils/testing';
import type { ExecutionContext } from '@cloudflare/workers-types';
import { afterAll, describe, expect, it, vi } from 'vitest';
import instrumentedApp, { app as rawApp } from '../index';

describe('Observability Propagation', () => {
  const testEnv = {
    ...getTestBindings(),
  };

  afterAll(async () => {
    await close();
  });

  it('should attach a valid W3C traceparent header to outgoing fetch calls', async () => {
    const db = connect(testEnv.DATABASE_URL);
    const tenantId = crypto.randomUUID();
    await db.insert(schema.tenants).values({
      id: tenantId,
      name: 'Observability Test',
      slug: `obs-test-${crypto.randomUUID()}`,
    });

    (rawApp as any).get('/v1/test-trace-outbound', async () => {
      await fetch('https://api.external-service.com/data');
      return Response.json({ ok: true });
    });

    const mockFetch = vi.fn().mockImplementation(async () => {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', mockFetch);

    const request = new Request('http://localhost/v1/test-trace-outbound', {
      method: 'GET',
      headers: { 'x-tenant-id': tenantId },
    });

    if (instrumentedApp.fetch) {
      await instrumentedApp.fetch(
        request as any,
        testEnv as any,
        {
          waitUntil: (promise: Promise<unknown>) => promise,
          passThroughOnException: () => {
            // Intentionally empty for test mock
          },
        } as unknown as ExecutionContext,
      );
    }

    const outboundCall = mockFetch.mock.calls.find(
      (call) => !call[0].toString().includes('localhost'),
    );

    if (!outboundCall) {
      throw new Error('Outbound fetch call to external service was not captured');
    }

    const [input, init] = outboundCall;
    const headers = new Headers((input instanceof Request ? input.headers : init?.headers) as any);
    const traceparent = headers.get('traceparent');

    const traceparentRegex = /^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$/;
    expect(traceparent).toMatch(traceparentRegex);
  });
});
