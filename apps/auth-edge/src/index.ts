import { instrument } from '@microlabs/otel-cf-workers';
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
import oauthConfig from '@/routes/.well-known/oauth-authorization-server';
import openidConfig from '@/routes/.well-known/openid-configuration';
import authRouter from '@/routes/auth';
import docs from '@/routes/docs';
import mfa from '@/routes/mfa';
import orgsRouter from '@/routes/orgs';
import uiRouter from '@/routes/ui';
import userRouter from '@/routes/user';
import stripeWebhook from '@/routes/webhooks/stripe';
import type { HonoContext } from '@/types';

export const app = new Hono<HonoContext>();

app.use('*', requestId());
app.use('*', initMiddleware);
app.use('*', outboxProcessor);

app.use(
  '/.well-known/*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'OPTIONS'],
    maxAge: 86400,
  }),
);

app.use(
  '*',
  secureHeaders({
    strictTransportSecurity: 'max-age=63072000; includeSubDomains; preload',
    xFrameOptions: 'DENY',
    xContentTypeOptions: 'nosniff',
    referrerPolicy: 'no-referrer',
    contentSecurityPolicy: {
      defaultSrc: ["'none'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com'],
      connectSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https://unpkg.com'],
      baseUri: ["'none'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: [],
    },
  }),
);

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

app.route('/v1/webhooks/stripe', stripeWebhook);

app.use('*', loggerMiddleware);
app.use('/v1/*', rateLimiter);

app.onError(globalErrorHandler);

app.route('/v1/docs', docs);
app.route('/.well-known/jwks.json', jwks);
app.route('/.well-known/openid-configuration', openidConfig);
app.route('/.well-known/oauth-authorization-server', oauthConfig);
app.route('/v1/auth', authRouter);
app.route('/v1/user', userRouter);
app.route('/v1/mfa', mfa);

app.route('/', uiRouter);
app.route('/v1/orgs', orgsRouter);

app.get('/v1/health', (c) => c.json({ status: 'ok', env: c.env.APP_ENV }));

export default instrument(app, (env: Record<string, string>) => {
  return {
    service: {
      name: 'auth-edge',
      namespace: 'axiom',
    },
    exporter: {
      url: env.OTEL_EXPORTER_OTLP_ENDPOINT,
      headers: {
        'x-otlp-api-key': env.OTEL_EXPORTER_OTLP_HEADERS,
      },
    },
  };
});
