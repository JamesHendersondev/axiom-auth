import type { IncomingMessage, ServerResponse } from 'node:http';
import type { UserPayload } from '@axiom/core';
import type { AxiomClient } from './client';

export interface AxiomRequest extends IncomingMessage {
  auth?: UserPayload;
}

interface FastifyRequest {
  headers: IncomingMessage['headers'];
  auth?: UserPayload;
}

interface FastifyReply {
  code(statusCode: number): FastifyReply;
  send(payload: unknown): FastifyReply;
}

export const createMiddleware = (client: AxiomClient) => {
  const sendError = (res: ServerResponse, status: number, message: string) => {
    res.setHeader('Content-Type', 'application/json');
    res.statusCode = status;
    res.end(
      JSON.stringify({
        success: false,
        message,
        code: 'UNAUTHORIZED',
      }),
    );
  };

  return {
    express: async (req: AxiomRequest, res: ServerResponse, next: () => void) => {
      const authHeader = req.headers.authorization;

      if (!authHeader || Array.isArray(authHeader) || !authHeader.startsWith('Bearer ')) {
        return sendError(res, 401, 'Unauthorized');
      }

      const token = authHeader.slice(7);

      try {
        req.auth = await client.verifyAccessToken(token);
        next();
      } catch {
        return sendError(res, 401, 'Unauthorized');
      }
    },

    fastify: async (request: FastifyRequest, reply: FastifyReply) => {
      const authHeader = request.headers.authorization;

      if (!authHeader || Array.isArray(authHeader) || !authHeader.startsWith('Bearer ')) {
        return reply.code(401).send({
          success: false,
          message: 'Unauthorized',
          code: 'UNAUTHORIZED',
        });
      }

      const token = authHeader.slice(7);

      try {
        request.auth = await client.verifyAccessToken(token);
      } catch {
        return reply.code(401).send({
          success: false,
          message: 'Unauthorized',
          code: 'UNAUTHORIZED',
        });
      }
    },
  };
};
