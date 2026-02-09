import { logger } from '@axiom/utils';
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

// 1. Basic Security & Identity
app.use('*', requestId());
app.use('*', secureHeaders());

app.use(initMiddleware);

// 2. Context Injection
app.use('*', async (c, next) => {
  const traceId = c.get('requestId');
  c.set('traceId', traceId);
  c.set('logger', logger.child({ traceId }));
  c.header('X-Trace-Id', traceId);
  c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  await next();
});

// 3. CORS (Whitelist Logic)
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

// 4. Logging
app.use('*', loggerMiddleware);

// 5. Documentation (Public, No Rate Limit)
app.route('/', docs);

// 6. Rate Limiting (Protects everything below)
app.use(`${basePath}/*`, rateLimiter);

// 7. Error Handling
app.onError(globalErrorHandler);

// 8. Routes
app.route('/', jwks);
app.route('/', authRouter);

// 9. Outbox Processor (Runs after response is sent)
app.use('*', outboxProcessor);

app.get(`${basePath}/health`, (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default app;
