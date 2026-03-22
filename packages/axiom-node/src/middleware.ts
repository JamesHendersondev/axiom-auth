import type { IncomingMessage, ServerResponse } from 'node:http';

import type { UserPayload } from '@axiom/core';
import type { AxiomClient } from './client';

export interface AxiomRequest extends IncomingMessage {
  auth?: UserPayload;
}

export const createMiddleware = async (client: AxiomClient) => {
  return async (req: AxiomRequest, res: ServerResponse, next: () => void) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || Array.isArray(authHeader) || !authHeader.startsWith('Bearer ')) {
      res.statusCode = 401;
      res.end('Unauthorized');
      return;
    }

    const authToken = authHeader.split(' ')[0] as string;

    try {
      req.auth = await client.verifyAccessToken(authToken);
      next();
    } catch (_error) {
      res.statusCode = 401;
      res.end('Unauthorized');
      return;
    }
  };
};
