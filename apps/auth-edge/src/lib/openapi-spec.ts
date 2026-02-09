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
    '/register': {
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
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  name: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          '400': {
            description: 'Validation Error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
          '409': { description: 'Conflict' },
        },
      },
    },
    '/login': {
      post: {
        summary: 'Authenticate a user',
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
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          '401': {
            description: 'Unauthorized',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
          '429': { description: 'Too Many Requests' },
        },
      },
    },
  },
};
