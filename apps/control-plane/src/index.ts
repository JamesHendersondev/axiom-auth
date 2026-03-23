import 'reflect-metadata';
import { connect, UnitOfWork } from '@axiom/database';
import { logger } from '@axiom/utils';
import fastify, { type FastifyInstance } from 'fastify';
import { container } from 'tsyringe';
import { CreateOrganizationCommand } from '@/application/commands/create-organization.command';
import { CreateOrganizationHandler } from '@/application/commands/create-organization.handler';
import { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import { CreateTenantHandler } from '@/application/commands/create-tenant.handler';
import { InitiateExportCommand } from '@/application/commands/initiate-export.command';
import { InitiateExportHandler } from '@/application/commands/initiate-export.handler';
import { InviteUserCommand } from '@/application/commands/invite-user.command';
import { InviteUserHandler } from '@/application/commands/invite-user.handler';
import { GetUserHandler } from '@/application/queries/get-user.handler';
import { GetUserQuery } from '@/application/queries/get-user.query';
import { CommandBus } from '@/infrastructure/bus/command-bus';
import { QueryBus } from '@/infrastructure/bus/query-bus';
import { GrpcServer } from '@/infrastructure/grpc/grpc-server';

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
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }
  const db = connect(dbUrl);

  container.registerInstance('database', db);
  container.registerInstance('UnitOfWork', new UnitOfWork('system', db));
  container.resolve(CommandBus).register(CreateTenantCommand, CreateTenantHandler);
  container.resolve(CommandBus).register(CreateOrganizationCommand, CreateOrganizationHandler);
  container.resolve(CommandBus).register(InviteUserCommand, InviteUserHandler);
  container.resolve(CommandBus).register(InitiateExportCommand, InitiateExportHandler);
  container.resolve(QueryBus).register(GetUserQuery, GetUserHandler);
  container.resolve(GrpcServer).start(50051);

  const httpServer = new HttpServer();
  await httpServer.start(8000);
};

await bootstrap().catch((err) => {
  logger.error(err);
  process.exit(1);
});
