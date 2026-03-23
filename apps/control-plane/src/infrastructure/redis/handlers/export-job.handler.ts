import type { ExportStreamService, S3StorageService, StreamHandler } from '@axiom/core';
import type { UnitOfWork } from '@axiom/database';
import { logger } from '@axiom/utils';
import { singleton } from 'tsyringe';

@singleton()
export class ExportJobHandler implements StreamHandler {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly exportStreamService: ExportStreamService,
    private readonly storageService: S3StorageService,
  ) {}

  async handle(eventName: string, payload: object & { jobId: string; tenantId: string }) {
    const { jobId, tenantId } = payload;

    if (!jobId || !tenantId) throw new Error('Payload Missing Job ID or Tenant ID');

    await this.uow.execute(async (scope) => {
      scope.exports.updateStatus(jobId, 'PROCESSING');
      const storageKey = `exports/${tenantId}/${jobId}.jsonl`;
      const uploadStream = this.storageService.createUploadStream(storageKey);

      try {
        await this.exportStreamService.exportTenantData(tenantId, uploadStream);
        scope.exports.markCompleted(jobId, storageKey, new Date(Date.now() + 24 * 60 * 60 * 1000));
        logger.info(
          `Successfully Completed Job "${jobId}" under tenant : "${tenantId}" Data Export. Event Name ${eventName}`,
        );
      } catch (error: unknown) {
        const message =
          typeof error === 'object' && error !== null && 'message' in error
            ? (error as { message: string }).message
            : 'Unknown';

        scope.exports.markFailed(jobId, message);
        logger.error(
          `Error While Executing Data Exporting Job "${jobId}" under tenant : "${tenantId}" with Error Message ${message} {tenantId}" Data Export. Event Name ${eventName}`,
        );
      }
    });
  }
}
