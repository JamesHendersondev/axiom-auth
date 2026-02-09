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
        throw new ApiError('SYSTEM.INVALID_REQUEST_HEADERS', headerResult.issues[0]?.message);
      }
      c.set('validHeaders', headerResult.output);
    }

    if (bodySchema) {
      const body = await c.req.json();
      const bodyResult = safeParse(bodySchema, body);

      if (!bodyResult.success) {
        throw new ApiError('SYSTEM.INVALID_REQUEST_BODY', bodyResult.issues[0]?.message);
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
