/** biome-ignore-all lint/style/useNamingConvention: we have to use those. */

export const openApiSpec = {
  openapi: '3.1.1',
  info: {
    title: 'Axiom Auth API',
    version: '1.0.0',
    description: 'The Edge-native authentication API for Axiom.',
  },
  servers: [
    { url: 'https://auth.axiom.com/v1', description: 'Production Edge' },
    { url: 'http://localhost:8787/v1', description: 'Local Development' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'PASETO',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: 'user_01HGP...' },
          email: {
            type: 'string',
            format: 'email',
            example: 'alex@example.com',
          },
          name: { type: 'string', nullable: true, example: 'Alex Chen' },
          role: {
            type: 'string',
            enum: ['member', 'admin', 'owner'],
            example: 'member',
          },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/User' },
          accessToken: { type: 'string', example: 'v4.public.eyJ...' },
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'ApiError' },
          message: { type: 'string', example: 'Invalid credentials' },
          traceId: { type: 'string', example: 'req_abc123' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health Check',
        responses: { '200': { description: 'OK' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new user',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                  name: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/refresh': {
      post: {
        summary: 'Refresh Access Token',
        security: [{ CookieAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { accessToken: { type: 'string' } },
                },
              },
            },
          },
          '401': { description: 'Invalid Session' },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Logout',
        security: [{ CookieAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: { '200': { description: 'Logged out' } },
      },
    },
    '/auth/social/{provider}': {
      get: {
        summary: 'Initiate Social Login',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            in: 'header',
            name: 'provider',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
          {
            in: 'query',
            name: 'redirect_to',
            required: false,
            schema: {
              type: 'string',
            },
          },
        ],
        responses: {
          302: {
            description: "Redirect to the OAuth provider's authorization page",
            headers: {
              Location: {
                description: 'URL of the OAuth provider login page',
                schema: {
                  type: 'string',
                  format: 'uri',
                },
              },
            },
          },
        },
      },
    },
    '/auth/callback/{provider}': {
      get: {
        summary: 'OAuth Provider Callback',
        parameters: [
          {
            in: 'path',
            name: 'provider',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
          {
            in: 'query',
            name: 'code',
            required: true,
            schema: { type: 'string' },
          },
          {
            in: 'query',
            name: 'state',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          302: {
            description:
              'Redirect back to the frontend or the redirect_to destination once the session is established',
            headers: {
              Location: {
                description: 'URL to redirect the user after successful OAuth callback',
                schema: { type: 'string', format: 'uri' },
              },
            },
          },
        },
      },
    },
  },
};
