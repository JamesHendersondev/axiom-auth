import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { type BaseIssue, type BaseSchema, safeParse } from 'valibot';

type ValidatorOptions = {
  bodySchema?: BaseSchema<unknown, unknown, BaseIssue<unknown>>;
  headerSchema?: BaseSchema<unknown, unknown, BaseIssue<unknown>>;
};

export const validate = ({ bodySchema, headerSchema }: ValidatorOptions) => {
  return async (c: Context, next: Next) => {
    if (headerSchema) {
      const headerResult = safeParse(headerSchema, Object.fromEntries(c.req.raw.headers));
      if (!headerResult.success) {
        // we will use this in a moment : headerResult.issues[0]?.message
        throw new ApiError('SYSTEM.INVALID_REQUEST_HEADERS');
      }
      c.set('validHeaders', headerResult.output);
    }

    if (bodySchema) {
      const body = await c.req.json();
      const bodyResult = safeParse(bodySchema, body);

      if (!bodyResult.success) {
        // we will use this in a moment : bodyResult.issues[0]?.message
        throw new ApiError('SYSTEM.INVALID_REQUEST_BODY');
      }
      c.set('validData', bodyResult.output);
    }
    await next();
  };
};

export const getValidData = <T>(c: Context): T => {
  return c.get('validData') as T;
};

export const getValidHeaders = <T>(c: Context): T => {
  return c.get('validHeaders') as T;
};
