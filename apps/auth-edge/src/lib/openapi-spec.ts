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
};
