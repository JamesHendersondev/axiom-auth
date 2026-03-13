import { faker } from '@faker-js/faker';
import { expect } from 'vitest';
import { getMessage, type MessageKey } from './lib/messages';
import type { ApiResponse } from './types';

export * from './testing/auth-helpers';
export * from './testing/test-env';

export const getFakeIp = (): string => faker.internet.ip();
export const getFakeUserAgent = (): string => faker.internet.userAgent();

export const assertApiResponse = async <T = unknown>(
  res: Response,
  expectedKey: MessageKey,
): Promise<ApiResponse<T> & { status: number; headers: Record<string, string> }> => {
  const expected = getMessage(expectedKey);
  const body = (await res.json()) as ApiResponse<T>;

  expect(res.status).toBe(expected.status);

  if (body.success) {
    expect(body.message).toBe(expected.message);
    expect(body.code).toBe(expected.code);
  } else {
    expect(body.message).toBe(expected.message);
    expect(body.code).toBe(expected.code);
    expect(body.traceId).toBeDefined();
    expect(body.error).toBeDefined();
  }

  const headers: Record<string, string> = {};
  res.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return { ...body, status: res.status, headers };
};
