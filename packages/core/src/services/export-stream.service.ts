import { Readable, Transform, type Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { type DatabaseInstance, eq, schema } from '@axiom/database';

export class ExportStreamService {
  constructor(private readonly db: DatabaseInstance) {}

  private createJsonlTransformer(): Transform {
    return new Transform({
      writableObjectMode: true,
      transform(chunk, _encoding, callback) {
        this.push(`${JSON.stringify(chunk)}\n`);
        callback();
      },
    });
  }
  async exportTenantData(tenantId: string, destination: Writable): Promise<void> {
    const query = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.tenantId, tenantId))
      .limit(1000);

    try {
      await pipeline(Readable.from(query), this.createJsonlTransformer(), destination);
    } catch (_error) {
      //
    }
  }
}
