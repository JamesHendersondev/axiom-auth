import { logger } from '@axiom/utils';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { globalErrorHandler } from '@/middleware/error-handler';
import { loggerMiddleware } from '@/middleware/logger';
import { rateLimiter } from '@/middleware/rate-limiter';
import { servicesMiddleware } from '@/middleware/services';
import jwks from '@/routes/.well-known/jwks.json';
import loginRoute from '@/routes/auth/login';
import registerRoute from '@/routes/auth/register';
import type { HonoContext } from '@/types';
import { validate } from './middleware/validation';
import { authHeadersSchema } from './schemas/auth';

const app = new Hono<HonoContext>();
const basePath = '/v1';

app.use('*', requestId());
app.use('*', secureHeaders());
app.use('*', cors());

// Context Injection & Standard Headers
app.use('*', async (c, next) => {
  const traceId = c.get('requestId');
  c.set('traceId', traceId);
  c.set('logger', logger.child({ traceId }));

  c.header('X-Trace-Id', traceId);

  c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');

  await next();
});

app.use('*', loggerMiddleware);

app.use(`${basePath}/auth`, validate({ headerSchema: authHeadersSchema }), servicesMiddleware);

app.use(`${basePath}/*`, rateLimiter);

app.onError(globalErrorHandler);

app.route('/', jwks);

// Auth Routes:
app.route(`${basePath}/auth`, registerRoute);
app.route(`${basePath}/auth`, loginRoute);

app.route(`${basePath}`, app);

app.get(`${basePath}/health`, (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
