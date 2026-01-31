import { ApiError } from '@axiom/utils';
import type { Context } from 'hono';

export const globalErrorHandler = async (err: unknown, c: Context) => {
  const logger = c.get('logger');
  const traceId = c.get('traceId');
  const statusCode = err instanceof ApiError ? err.statusCode : 500;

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
    statusCode as unknown as Parameters<typeof c.json>[1],
  );
};
