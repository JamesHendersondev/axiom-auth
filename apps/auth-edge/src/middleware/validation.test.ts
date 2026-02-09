import { type ApiResponse, getMessage, logger } from '@axiom/utils';
import { Hono } from 'hono';
import { requestId } from 'hono/request-id';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';
import { globalErrorHandler } from '@/middleware/error-handler';
import { validate } from '@/middleware/validation';
import type { HonoContext } from '@/types';

describe('ModuleName', () => {
  // creating a mini app for this testing
  const testApp = new Hono<HonoContext>();
  testApp.use('*', requestId());
  testApp.use('*', async (c, next) => {
    const traceId = c.get('requestId');
    c.set('traceId', traceId);
    c.set('logger', logger.child({ traceId }));
    c.header('X-Trace-Id', traceId);
    await next();
  });

  testApp.use('*', requestId());
  testApp.onError(globalErrorHandler);

  testApp.post('/test', validate({ bodySchema: v.object({ username: v.string() }) }), (c) =>
    c.json({ ok: true }),
  );

  it('should return standardized 400 error when validation fails', async () => {
    const res = await testApp.request('/test', {
      method: 'POST',
      body: JSON.stringify({ wrongField: 'oops' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const body = (await res.json()) as Extract<ApiResponse, { success: false }>;
    const messageObj = getMessage('SYSTEM.INVALID_REQUEST_BODY');

    expect(res.status).toBe(messageObj.status);
    expect(body).toHaveProperty('error', 'ApiError');
    expect(body).toHaveProperty('traceId');
    expect(body.message).toBe(messageObj.message);
    expect(body.code).toBe(messageObj.code);
    expect(body.cause).toBe('Invalid key: Expected "username" but received undefined');
  });
});
