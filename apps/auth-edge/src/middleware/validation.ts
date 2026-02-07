import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { type BaseIssue, type BaseSchema, safeParse } from 'valibot';

export const validate = (
  bodySchema: BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  headerSchema?: BaseSchema<Record<string, unknown>, unknown, BaseIssue<unknown>>,
) => {
  return async (c: Context, next: Next) => {
    const ParsedHonoBody = await c.req.json();
    const result = safeParse(bodySchema, ParsedHonoBody);

    if (result.success) {
      c.set('validData', result.output);
      await next();
      return;
    }

    if (headerSchema) {
      const headersObj: Record<string, string | undefined> = {};

      if ('shape' in headerSchema) {
        const keys = Object.keys((headerSchema as any).shape);
        for (const key of keys) {
          headersObj[key] = c.req.header(key);
        }
      } else {
        throw new Error('validateHeader expects an object schema');
      }

      const result = safeParse(headerSchema, headersObj);

      if (result.success) {
        c.set('validHeaders', result.output);
        await next();
        return;
      }

      throw new ApiError(result.issues ? result.issues[0].message : 'HEADER VALIDATION ERROR', 400);
    }

    throw new ApiError(result.issues ? result.issues[0].message : 'VALIDATION ERROR', 400);
  };
};
