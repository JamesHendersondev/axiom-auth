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
};
