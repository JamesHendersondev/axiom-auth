import { ApiError } from '@axiom/utils';
import type { Context, Next } from 'hono';
import { type BaseIssue, type BaseSchema, type ObjectEntries, safeParse } from 'valibot';

type ValidatorOptions = {
  bodySchema?: BaseSchema<unknown, unknown, BaseIssue<unknown>>;
  headerSchema?: BaseSchema<unknown, unknown, BaseIssue<unknown>>;
};

export const validate = ({ bodySchema, headerSchema }: ValidatorOptions) => {
  return async (c: Context, next: Next) => {
    if (headerSchema) {
      const headersObj: Record<string, string | undefined> = {};

      if ('entries' in headerSchema) {
        const keys = Object.keys(headerSchema.entries as ObjectEntries);
        for (const key of keys) {
          headersObj[key] = c.req.header(key);
        }
      }
      const headerResult = safeParse(headerSchema, headersObj);

      if (!headerResult.success) {
        throw new ApiError(headerResult.issues[0]?.message ?? 'Invalid request headers', 400);
      }

      c.set('validHeaders', headerResult.output);
    }

    if (bodySchema) {
      const body = await c.req.json();
      const bodyResult = safeParse(bodySchema, body);

      if (!bodyResult.success) {
        throw new ApiError(bodyResult.issues[0]?.message ?? 'Invalid request body', 400);
      }

      c.set('validData', bodyResult.output);
    }

    await next();
  };
};
