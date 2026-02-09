import { ApiError, type ApiResponse, getMessage, type MessageKey } from '@axiom/utils';
import type { Context } from 'hono';
import type { ContentfulStatusCode, StatusCode } from 'hono/utils/http-status';
import type { HonoContext } from '@/types';

export const success = <T, K extends MessageKey>(
  c: Context<HonoContext>,
  data: T,
  res: K,
  meta?: Record<string, unknown>,
) => {
  const message = getMessage(res);
  return c.json(
    {
      success: true,
      data,
      message: message.message,
      code: message.code,
      meta,
    } satisfies ApiResponse<T>,
    message.status as ContentfulStatusCode,
  );
};

export const error = (
  c: Context<HonoContext>,
  err: Error | ApiError | unknown,
  status: StatusCode = 500,
) => {
  const traceId = c.get('traceId') || 'unknown-trace-id';
  const isApiError = err instanceof ApiError;
  const errorName = isApiError ? err.name : err instanceof Error ? err.name : 'InternalServerError';
  const message = err instanceof Error ? err.message : 'An unexpected error occurred';
  const code = isApiError ? err.code : 'AN_UNEXPECTED_ERROR_OCCURRED';

  return c.json(
    {
      success: false,
      error: errorName,
      message,
      traceId,
      code,
    } satisfies ApiResponse,
    status as ContentfulStatusCode,
  );
};
