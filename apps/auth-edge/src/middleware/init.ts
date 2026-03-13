import { connect } from '@axiom/database';
import { logger as baseLogger } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { getConnectionsFromEnv } from '@/lib/infra';
import { success } from '@/lib/response';
import type { HonoContext } from '@/types';

export const initMiddleware = async (c: Context<HonoContext>, next: Next) => {
  const traceId = c.get('requestId') || crypto.randomUUID();
  const log = baseLogger?.child ? baseLogger.child({ traceId }) : baseLogger;

  c.set('success', success);
  c.set('connections', getConnectionsFromEnv);
  c.set('traceId', traceId);
  c.set('logger', log);

  try {
    c.header('X-Trace-Id', traceId);
  } catch (e) {
    const _ignore = e;
  }

  connect(c.env.DATABASE_URL);
  return await next();
};
