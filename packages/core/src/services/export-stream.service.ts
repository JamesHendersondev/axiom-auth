import { Readable, Transform, type Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { and, asc, type DatabaseInstance, eq, gt, schema } from '@axiom/database';
import { logger } from '@axiom/utils';

export class ExportStreamService {
  constructor(private readonly db: DatabaseInstance) {}

  private async *getUsersGenerator(tenantId: string) {
    let lastId = '';
    const pageSize = 1000;

    while (true) {
      const batch = await this.db
        .select()
        .from(schema.users)
        .where(
          and(
            eq(schema.users.tenantId, tenantId),
            lastId ? gt(schema.users.id, lastId) : undefined,
          ),
        )
        .orderBy(asc(schema.users.id))
        .limit(pageSize);

      if (batch.length === 0) break;

      for (const user of batch) {
        yield user;
        lastId = user.id;
      }

      if (batch.length < pageSize) break;
    }
  }

  private createJsonlTransformer(): Transform {
    return new Transform({
      writableObjectMode: true,
      transform(chunk, _encoding, callback) {
        try {
          const jsonString = JSON.stringify(chunk);
          this.push(`${jsonString}\n`);
          callback();
        } catch (err) {
          callback(err instanceof Error ? err : new Error('JSON Serialization failed'));
        }
      },
    });
  }

  async exportTenantData(tenantId: string, destination: Writable): Promise<void> {
    try {
      await pipeline(
        Readable.from(this.getUsersGenerator(tenantId)),
        this.createJsonlTransformer(),
        destination,
      );

      logger.info({ tenantId }, 'Streaming export completed successfully');
    } catch (error) {
      logger.error({ err: error, tenantId }, 'Streaming export failed');
      throw error;
    }
  }
}
