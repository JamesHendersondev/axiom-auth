import 'reflect-metadata';
import '@/otel';
import { timingSafeEqual } from 'node:crypto';
import { STREAM_CONFIG } from '@axiom/config';
import { IoRedisAdapter, Redis, RedisService, StreamConsumer } from '@axiom/core';
import { connect, UnitOfWork } from '@axiom/database';
import { ApiError, logger } from '@axiom/utils';
import fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import { container } from 'tsyringe';
import { CreateOrganizationCommand } from '@/application/commands/create-organization.command';
import { CreateOrganizationHandler } from '@/application/commands/create-organization.handler';
import { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import { CreateTenantHandler } from '@/application/commands/create-tenant.handler';
import { InitiateExportCommand } from '@/application/commands/initiate-export.command';
import { InitiateExportHandler } from '@/application/commands/initiate-export.handler';
import { InviteUserCommand } from '@/application/commands/invite-user.command';
import { InviteUserHandler } from '@/application/commands/invite-user.handler';
import { UpdateUserStatusCommand } from '@/application/commands/update-user-status.command';
import { UpdateUserStatusHandler } from '@/application/commands/update-user-status.handler';
import { GetUserHandler } from '@/application/queries/get-user.handler';
import { GetUserQuery } from '@/application/queries/get-user.query';
import { CommandBus } from '@/infrastructure/bus/command-bus';
import { QueryBus } from '@/infrastructure/bus/query-bus';
import { GrpcServer } from '@/infrastructure/grpc/grpc-server';
import { ExportJobHandler } from '@/infrastructure/redis/handlers/export-job.handler';
import { prometheusExporter } from '@/otel';

class HttpServer {
  constructor(private app: FastifyInstance = fastify()) {
    this.app.get('/metrics', { preHandler: this.metricsGuard.bind(this) }, (request, reply) => {
      prometheusExporter.getMetricsRequestHandler(request.raw, reply.raw);
    });
  }

  private metricsGuard(request: FastifyRequest, _reply: FastifyReply) {
    const expectedToken = process.env.METRICS_SCRAPE_TOKEN ?? '';
    const rawHeader = request.headers['x-metrics-token'];

    const receivedToken = Array.isArray(rawHeader) ? rawHeader[0] : (rawHeader ?? '');

    const expectedBuffer = Buffer.from(expectedToken);
    const receivedBuffer = Buffer.from(receivedToken);

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      throw new ApiError('AUTH.INVALID_CREDENTIALS');
    }
  }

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

const startWorkerLoop = async (consumer: StreamConsumer) => {
  logger.info('🎧 Export Worker Loop started and listening for events...');

  await consumer.init();

  while (true) {
    try {
      await consumer.process();
    } catch (err) {
      logger.error({ err }, 'Error during export stream processing cycle');
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
};

const bootstrap = async () => {
  const dbUrl = process.env.DATABASE_URL;
  const redisUrl = process.env.REDIS_URL;

  if (!dbUrl || !redisUrl) {
    throw new Error('DATABASE_URL and REDIS_URL environment variables are required');
  }

  const db = connect(dbUrl);
  const redisClient = new Redis(redisUrl);
  const redisAdapter = new IoRedisAdapter(redisClient);
  const redisService = new RedisService(redisAdapter);

  container.registerInstance('database', db);
  container.registerInstance('UnitOfWork', new UnitOfWork('system', db));
  container.resolve(CommandBus).register(CreateTenantCommand, CreateTenantHandler);
  container.resolve(CommandBus).register(CreateOrganizationCommand, CreateOrganizationHandler);
  container.resolve(CommandBus).register(InviteUserCommand, InviteUserHandler);
  container.resolve(CommandBus).register(InitiateExportCommand, InitiateExportHandler);
  container.resolve(QueryBus).register(GetUserQuery, GetUserHandler);
  container.resolve(CommandBus).register(UpdateUserStatusCommand, UpdateUserStatusHandler);
  container.resolve(GrpcServer).start(50051);
  container.resolve(RedisService);
  container.resolve(ExportJobHandler);

  const exportHandler = container.resolve(ExportJobHandler);
  const exportConsumer = new StreamConsumer(
    redisService,
    STREAM_CONFIG.AUTH_EVENTS.KEY,
    'control-plane-export-group',
    `cp-worker-${crypto.randomUUID().slice(0, 8)}`,
    exportHandler,
  );

  startWorkerLoop(exportConsumer).catch((err) => {
    logger.fatal({ err }, 'Critical failure in Export Worker Loop');
  });

  const httpServer = new HttpServer();
  await httpServer.start(8000);
};

await bootstrap().catch((err) => {
  logger.error(err);
  process.exit(1);
});
