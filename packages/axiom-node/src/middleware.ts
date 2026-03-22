import type { IncomingMessage, ServerResponse } from 'node:http';

import type { UserPayload } from '@axiom/core';
import type { AxiomClient } from './client';

export interface AxiomRequest extends IncomingMessage {
  auth?: UserPayload;
}

export const createMiddleware = async (client: AxiomClient) => {
  const sendError = (res: ServerResponse, status: number, message: string) => {
    res.setHeader('Content-Type', 'application/json');
    res.statusCode = status;
    res.end(
      JSON.stringify({
        success: false,
        message: message,
        code: 'UNAUTHORIZED',
      }),
    );
  };

  return async (req: AxiomRequest, res: ServerResponse, next: () => void) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || Array.isArray(authHeader) || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Unauthorized');
    }

    const authToken = authHeader.split(' ')[0] as string;

    try {
      req.auth = await client.verifyAccessToken(authToken);
      next();
    } catch (_error) {
      return sendError(res, 401, 'Unauthorized');
    }
  };
};
