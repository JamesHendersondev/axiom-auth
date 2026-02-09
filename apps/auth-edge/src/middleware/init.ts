import { logger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { success } from '@/lib/response';
import type { HonoContext } from '@/types';

export const initMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const traceId = c.get('requestId') || crypto.randomUUID();

  c.set('success', success);
  c.set('connections', getConnectionsFromEnv);
  c.set('traceId', traceId);
  c.set('logger', logger.child({ traceId }));

  c.header('X-Trace-Id', traceId);

  let hasContext = false;
  try {
    if (c.executionCtx) hasContext = true;
  } catch {
    hasContext = false;
  }

  if (!hasContext) {
    // @ts-expect-error - Polyfill for testing environment
    c.executionCtx = {
      waitUntil: async (promise: Promise<unknown>) => {
        await promise;
      },
      passThroughOnException: () => {
        //
      },
    };
  }

  await next();
};
