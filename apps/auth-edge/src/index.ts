import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { globalErrorHandler } from '@/middleware/error-handler';
import { initMiddleware } from '@/middleware/init';
import { loggerMiddleware } from '@/middleware/logger';
import { outboxProcessor } from '@/middleware/outbox-processor';
import { rateLimiter } from '@/middleware/rate-limiter';
import jwks from '@/routes/.well-known/jwks.json';
import authRouter from '@/routes/auth';
import docs from '@/routes/docs';
import type { HonoContext } from '@/types';

const app = new Hono<HonoContext>();
const basePath = '/v1';

app.use('*', requestId());
app.use('*', initMiddleware);
app.use('*', outboxProcessor);
app.use('*', secureHeaders());

app.use('*', (c, next) => {
  const corsMiddleware = cors({
    origin: (origin) => {
      const allowed =
        c.env.APP_ENV === 'development' ? origin : c.env.ALLOWED_ORIGINS?.split(',') || [];
      return allowed.includes(origin) ? origin : null;
    },
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  });
  return corsMiddleware(c, next);
});

app.use('*', loggerMiddleware);

app.route('/', docs);
app.use(`${basePath}/*`, rateLimiter);

app.onError(globalErrorHandler);

app.route('/.well-known/jwks.json', jwks);
app.route('/v1/auth', authRouter);

app.get(`${basePath}/health`, (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
