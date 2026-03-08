import 'reflect-metadata';
import { logger } from '@axiom/utils';
import fastify, { type FastifyInstance } from 'fastify';

class HttpServer {
  constructor(private app: FastifyInstance = fastify()) {}

  async start(port = 8000) {
    return new Promise<void>((resolve, reject) => {
      this.app.listen({ port, host: '0.0.0.0' }, (err, address) => {
        if (err) {
          logger.error(err);
          return reject(err);
        }
        logger.info(`Control Plane Server listening at ${address}`);
        resolve();
      });
    });
  }
}

const bootstrap = async () => {
  const httpServer = new HttpServer();
  await httpServer.start(8000);
};

await bootstrap().catch((err) => {
  logger.error(err);
  process.exit(1);
});
