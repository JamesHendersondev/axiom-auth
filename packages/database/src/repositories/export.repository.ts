import type { exportStatus } from '@axiom/config';
import * as orm from 'drizzle-orm';
import type { DatabaseInstance } from '../connection';
import { type ExportJobs, exportJobs, type InsertExportJobs } from '../schema/index';

export class ExportRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async create(data: Omit<InsertExportJobs, 'id' | 'tenantId'>): Promise<ExportJobs> {
    const [res] = await this.db
      .insert(exportJobs)
      .values({
        ...data,
        tenantId: this.tenantId,
      })
      .returning();
    return res;
  }

  async updateStatus(jobId: string, status: (typeof exportStatus)[number]): Promise<ExportJobs> {
    const [res] = await this.db
      .update(exportJobs)
      .set({
        status,
        updateAt: new Date(),
      })
      .where(orm.and(orm.eq(exportJobs.tenantId, this.tenantId), orm.eq(exportJobs.id, jobId)))
      .returning();
    return res;
  }

  async markCompleted(jobId: string, storageKey: string, expiresAt: Date): Promise<ExportJobs> {
    const [res] = await this.db
      .update(exportJobs)
      .set({
        status: 'COMPLETED',
        storageKey,
        expiresAt: expiresAt,
        updateAt: new Date(),
      })
      .where(orm.and(orm.eq(exportJobs.tenantId, this.tenantId), orm.eq(exportJobs.id, jobId)))
      .returning();
    return res;
  }

  async markFailed(jobId: string, error: string): Promise<ExportJobs> {
    const [res] = await this.db
      .update(exportJobs)
      .set({
        status: 'FAILED',
        error,
        updateAt: new Date(),
      })
      .where(orm.and(orm.eq(exportJobs.tenantId, this.tenantId), orm.eq(exportJobs.id, jobId)))
      .returning();
    return res;
  }

  async findById(jobId: string): Promise<ExportJobs | undefined> {
    const [res] = await this.db
      .select()
      .from(exportJobs)
      .where(orm.and(orm.eq(exportJobs.tenantId, this.tenantId), orm.eq(exportJobs.id, jobId)));
    return res ? res : undefined;
  }
}
