import { logger } from '@axiom/utils';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { globalErrorHandler } from '@/middleware/error-handler';
import type { HonoContext } from '@/types';

const app = new Hono<HonoContext>();

app.use('*', requestId());
app.use('*', secureHeaders());
app.use('*', cors());

app.use('*', async (c, next) => {
  const traceId = c.get('requestId');
  c.set('traceId', traceId);
  c.set('logger', logger.child({ traceId }));
  await next();
});

app.onError(globalErrorHandler);

app.get('/health', (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
