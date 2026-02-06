import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { type BaseIssue, type BaseSchema, safeParse } from 'valibot';

export const validateBody = async (schema: BaseSchema<unknown, unknown, BaseIssue<unknown>>) => {
  return async (c: Context, next: Next) => {
    const ParsedHonoBody = await await c.req.json();
    const result = safeParse(schema, ParsedHonoBody);

    if (result) {
      c.set('validData', result.output);
      await next();
    }

    throw new ApiError(result.issues ? result.issues[0].message : 'VALIDATION ERROR', 400);
  };
};
