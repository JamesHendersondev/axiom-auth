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

  it('should return 401 if the authorization header is missing', async () => {
    await middleware.express(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
    expect(res.end).toHaveBeenCalled();

    const responseBody = JSON.parse(res.end.mock.calls[0][0]);
    expect(responseBody.success).toBe(false);
    expect(responseBody.code).toBe('UNAUTHORIZED');
  });

  it('should return 401 if the token is not a Bearer token', async () => {
    req.headers.authorization = 'Basic dXNlcjpwYXNz';

    await middleware.express(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 if verification fails', async () => {
    mockClient.verifyAccessToken.mockRejectedValue(new Error('Token expired'));
    req.headers.authorization = 'Bearer expired-token';

    await middleware.express(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
    expect(res.end).toHaveBeenCalled();
  });

  it('should set application/json content type on error', async () => {
    await middleware.express(req, res, next);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'application/json');
  });
});
