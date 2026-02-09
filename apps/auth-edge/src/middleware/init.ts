import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { success } from '@/lib/response';
import type { HonoContext } from '@/types';

export const initMiddleware = async (c: Context<HonoContext>, next: Next) => {
  c.set('success', success);

  c.set('connections', getConnectionsFromEnv);

  if (!c.executionCtx) {
    // @ts-expect-error - Polyfill for testing environment
    c.executionCtx = {
      waitUntil: async (promise: Promise<unknown>) => {
        await promise;
      },
      passThroughOnException: () => {
        // null
      },
    };
  }

  await next();
};
