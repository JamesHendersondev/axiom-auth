/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import 'reflect-metadata';
import { UserService } from '@axiom/protos';
import { logger } from '@axiom/utils';
import * as grpc from '@grpc/grpc-js';
import { inject, singleton } from 'tsyringe';
import { UserServiceHandler } from '@/interfaces/grpc/user-service.handler';

@singleton()
export class GrpcServer {
  private readonly server = new grpc.Server();

  constructor(@inject(UserServiceHandler) private readonly userServiceHandler: UserServiceHandler) {
    this.server = new grpc.Server();
  }

  start(port = 50051): void {
    this.server.addService(
      UserService.UserServiceDefinition as any,
      this.userServiceHandler as any,
    );

    this.server.bindAsync(
      `0.0.0.0:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (error, boundPort) => {
        if (error) {
          logger.error({ error }, '❌ Failed to bind gRPC server');
          return;
        }

        this.server.start();
        logger.info(`📞 gRPC Server listening on port ${boundPort}`);
      },
    );
  }

  public async stop(): Promise<void> {
    return new Promise((resolve) => {
      this.server.tryShutdown(() => {
        logger.info('🛑 gRPC Server shut down');
        resolve();
      });
    });
  }
}
