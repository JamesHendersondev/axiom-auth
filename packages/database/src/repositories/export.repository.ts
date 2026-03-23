import type { DatabaseInstance } from '@/connection';
import { type ExportJobs, exportJobs, type InsertExportJobs } from '@/schema';

export class ExportRepository {
  constructor(
    private readonly db: DatabaseInstance,
    protected readonly tenantId: string,
  ) {}

  async create(data: Omit<InsertExportJobs, 'id'>): Promise<ExportJobs> {
    const [res] = await this.db.insert(exportJobs).values(data).returning();
    return res;
  }
}
