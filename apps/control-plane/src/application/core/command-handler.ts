/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */

import type { TenantScope } from '@axiom/database';
import type { Command } from '@/application/core/command';

export interface CommandHandler<C extends Command, R = void> {
  handle(command: C, scope: TenantScope): Promise<R>;
}

export type CommandHandlerClass<T extends Command> = new (...args: any[]) => CommandHandler<T, any>;
