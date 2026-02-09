import { IoRedisAdapter, RedisService } from '@axiom/core';
import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { expect } from 'vitest';
import { getMessage, type MessageKey } from './lib/messages';
import type { ApiResponse } from './types';

export const assertApiResponse = async (res: Response, expectedKey: MessageKey) => {
  const expected = getMessage(expectedKey);
  const body = (await res.json()) as ApiResponse;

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
};

export const createTestRedis = () => {
  const client = new Redis(env.REDIS_URL);
  const adapter = new IoRedisAdapter(client);
  const prefix = `test-${crypto.randomUUID()}`;
  return new RedisService(adapter, prefix);
};
