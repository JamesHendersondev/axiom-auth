import { ApiError, type ApiResponse } from '@axiom/utils';
import type { Context } from 'hono';
import type { ContentfulStatusCode, StatusCode } from 'hono/utils/http-status';
import type { HonoContext } from '@/types';

export const success = <T>(
  c: Context<HonoContext>,
  data: T,
  status: ContentfulStatusCode = 200,
  message?: string,
  meta?: Record<string, unknown>,
) => {
  return c.json(
    {
      success: true,
      data,
      message,
      meta,
    } satisfies ApiResponse<T>,
    status,
  );
};

export const error = (
  c: Context<HonoContext>,
  err: Error | ApiError | unknown,
  status: StatusCode = 500,
) => {
  const traceId = c.get('traceId') || 'unknown-trace-id';
  const isApiError = err instanceof ApiError;
  const isError = err instanceof Error;

  const errorName = isApiError ? err.name : isError ? err.name : 'InternalServerError';

  const message = isError ? err.message : 'An unexpected error occurred';

  const issues = isApiError ? (err as any).issues : undefined;

  return c.json(
    {
      success: false,
      error: errorName,
      message,
      traceId,
      issues,
    } satisfies ApiResponse,
    status as ContentfulStatusCode,
  );
};
