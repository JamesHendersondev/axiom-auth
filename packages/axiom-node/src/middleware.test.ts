import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiomClient } from './client';
import { createMiddleware } from './middleware';

describe('Middleware Adapter', () => {
  let mockClient: any;
  let middleware: any;
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    mockClient = {
      verifyAccessToken: vi.fn(),
    };
    middleware = createMiddleware(mockClient as unknown as AxiomClient);
    req = { headers: {} };
    res = {
      statusCode: 0,
      setHeader: vi.fn(),
      end: vi.fn(),
    };
    next = vi.fn();
  });

  it('should attach user and call next() for a valid token', async () => {
    const mockUser = { sub: 'user_123', email: 'test@example.com', role: 'member', tid: 't_1' };
    mockClient.verifyAccessToken.mockResolvedValue(mockUser);
    req.headers.authorization = 'Bearer valid-paseto-token';

    await middleware.express(req, res, next);

    expect(req.auth).toEqual(mockUser);
    expect(next).toHaveBeenCalled();
    expect(res.end).not.toHaveBeenCalled();
  });
});
