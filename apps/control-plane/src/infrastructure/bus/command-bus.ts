/** biome-ignore-all lint/complexity/noStaticOnlyClass: tsyringe DI class */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import 'reflect-metadata';
import type { UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { container, inject, singleton } from 'tsyringe';
import type { Command, CommandClass } from '@/application/core/command';
import type { CommandHandlerClass } from '@/application/core/command-handler';

@singleton()
export class CommandBus {
  private readonly registry = new Map<CommandClass<any>, CommandHandlerClass<any>>();
  constructor(@inject('UnitOfWork') private readonly unitOfWork: UnitOfWork) {}

  register<T extends Command>(command: CommandClass<T>, handler: CommandHandlerClass<T>): void {
    this.registry.set(command, handler);
  }

  async execute<T extends Command, R>(command: T): Promise<R> {
    const handlerClass = this.registry.get(command.constructor as CommandClass<T>);

    if (!handlerClass)
      throw new ApiError(
        'SYSTEM.INTERNAL_ERROR',
        `No handler registered for command: ${command.constructor.name}`,
      );

    const handler = container.resolve(handlerClass);

    return await this.unitOfWork.execute(async (scope) => {
      return await handler.handle(command, scope);
    });
  }
}
