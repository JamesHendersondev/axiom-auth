import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { HonoContext } from '@/types';

export const globalErrorHandler = async (err: unknown, c: Context<HonoContext>) => {
  const logger = c.get('logger');
  const traceId = c.get('traceId');

  c.header('X-Trace-Id', traceId);

  const statusCode: number = err instanceof ApiError ? err.statusCode : 500;

  if (statusCode >= 500) {
    logger.error(
      {
        err: err instanceof Error ? { message: err.message, stack: err.stack } : err,
        traceId,
      },
      'Critical system error caught by global handler',
    );
  } else {
    logger.warn(
      {
        message: err instanceof Error ? err.message : String(err),
        traceId,
      },
      'Request rejected due to client error',
    );
  }

  return c.json(
    {
      // biome-ignore lint/security/noSecrets: traceId is not a secret, it's a request correlation ID
      error: err instanceof Error ? err.name : 'InternalServerError',
      message: err instanceof Error ? err.message : 'An unexpected error occurred',
      traceId,
    },
    statusCode as ContentfulStatusCode,
  );
};
