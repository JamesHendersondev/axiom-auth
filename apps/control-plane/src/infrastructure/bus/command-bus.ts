/** biome-ignore-all lint/complexity/noStaticOnlyClass: tsyringe DI class */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import 'reflect-metadata';
import type { UnitOfWork } from '@axiom/database';
import { inject, singleton } from 'tsyringe';
import type { Command, CommandClass } from '@/application/core/command';
import type { CommandHandlerClass } from '@/application/core/command-handler';

@singleton()
export class CommandBus {
  private readonly registry = new Map<CommandClass<any>, CommandHandlerClass<any>>();
  constructor(@inject('UnitOfWork') private readonly unitOfWork: UnitOfWork) {}

  register<T extends Command>(command: CommandClass<T>, handler: CommandHandlerClass<T>): void {
    this.registry.set(command, handler);
  }
}
