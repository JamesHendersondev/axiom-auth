import { logger as baseLogger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import type { HonoContext } from '@/types';

export const loggerMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const start = Date.now();

  await next();

  const log = c.get('logger') || baseLogger;
  const traceId = c.get('traceId') || 'no-trace-id';

  if (log?.info) {
    log.info({
      message: 'Request Completed',
      traceId,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      latencyMs: Date.now() - start,
      ip: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
    });
  }
};
