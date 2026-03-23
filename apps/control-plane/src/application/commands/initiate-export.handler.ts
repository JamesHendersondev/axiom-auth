import { AxiomEvent } from '@axiom/config';
import type { schema, TenantScope } from '@axiom/database';
import { singleton } from 'tsyringe';
import type { CommandHandler } from '../core/command-handler';
import type { InitiateExportCommand } from './initiate-export.command';

@singleton()
export class InitiateExportHandler implements CommandHandler<
  InitiateExportCommand,
  schema.ExportJobs
> {
  async handle(command: InitiateExportCommand, scope: TenantScope): Promise<schema.ExportJobs> {
    const res = await scope.exports.create({
      status: 'PENDING',
    });

    scope.queueEvent(AxiomEvent.DATA_EXPORT_REQUESTED, {
      jobId: res.id,
      tenantId: command.tenantId,
      requestorId: command.requestorId,
    });

    return res;
  }
}
