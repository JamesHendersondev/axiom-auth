import { assertApiResponse } from '@axiom/utils';
import { Hono } from 'hono';
import { requestId } from 'hono/request-id';
import * as v from 'valibot';
import { describe, it } from 'vitest';
import { globalErrorHandler } from '@/middleware/error-handler';
import { initMiddleware } from '@/middleware/init';
import { validate } from '@/middleware/validation';
import type { HonoContext } from '@/types';

describe('Validation Middleware', () => {
  const testApp = new Hono<HonoContext>();

  testApp.use('*', requestId());
  testApp.use('*', initMiddleware);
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

    await assertApiResponse(res, 'SYSTEM.INVALID_REQUEST_BODY');
  });
});
