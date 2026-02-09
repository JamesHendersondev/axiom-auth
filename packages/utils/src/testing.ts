import { expect } from 'vitest';
import { getMessage, type MessageKey } from './lib/messages';
import type { ApiResponse } from './types';

export const assertApiResponse = async (res: Response, expectedKey: MessageKey) => {
  const expected = getMessage(expectedKey);
  const body = (await res.json()) as ApiResponse;

  expect(res.status).toBe(expected.status);
  expect(body.message).toBe(expected.message);
  expect(body.code).toBe(expected.code);

  if (!body.success) {
    expect(body.traceId).toBeDefined();
    expect(body.error).toBeDefined();
  }
};
