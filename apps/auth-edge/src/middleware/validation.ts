import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { type BaseIssue, type BaseSchema, safeParse } from 'valibot';

export const validateBody = (schema: BaseSchema<unknown, unknown, BaseIssue<unknown>>) => {
  return async (c: Context, next: Next) => {
    const ParsedHonoBody = await c.req.json();
    const result = safeParse(schema, ParsedHonoBody);

    if (result.success) {
      c.set('validData', result.output);
      await next();
      return;
    }

    throw new ApiError(result.issues ? result.issues[0].message : 'VALIDATION ERROR', 400);
  };
};

export const validateHeader = (
  schema: BaseSchema<Record<string, unknown>, unknown, BaseIssue<unknown>>,
) => {
  return async (c: Context, next: Next) => {
    const headersObj: Record<string, string | undefined> = {};

    if ('shape' in schema) {
      const keys = Object.keys((schema as any).shape);
      for (const key of keys) {
        headersObj[key] = c.req.header(key);
      }
    } else {
      throw new Error('validateHeader expects an object schema');
    }

    const result = safeParse(schema, headersObj);

    if (result.success) {
      c.set('validHeaders', result.output);
      await next();
      return;
    }

    throw new ApiError(result.issues ? result.issues[0].message : 'HEADER VALIDATION ERROR', 400);
  };
};
