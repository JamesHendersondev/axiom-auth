import { logger } from '@axiom/utils';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { globalErrorHandler } from '@/middleware/error-handler';
import { loggerMiddleware } from '@/middleware/logger';
import { rateLimiter } from '@/middleware/rate-limiter';
import jwks from '@/routes/.well-known/jwks.json';
import authRouter from '@/routes/auth';
import docs from '@/routes/docs';
import type { HonoContext } from '@/types';

const app = new Hono<HonoContext>();
const basePath = '/v1';

app.use('*', requestId());
app.use('*', secureHeaders());
app.use(
  '*',
  cors({
    origin: (origin, c) => {
      const allowedOrigins = c.env.ALLOWED_ORIGINS?.split(',') || [];

      if (c.env.APP_ENV === 'development' || allowedOrigins.includes(origin)) {
        return origin;
      }

      return null;
    },
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  }),
);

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

app.route('/', docs);

app.use(`${basePath}/*`, rateLimiter);

app.onError(globalErrorHandler);

app.route('/', jwks);

// Auth Routes:
app.route('/', authRouter);

app.route(`${basePath}`, app);

app.get(`${basePath}/health`, (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
