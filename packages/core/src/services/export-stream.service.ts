import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { type DatabaseInstance, eq, schema } from '@axiom/database';

export class ExportStreamService {
  constructor(private readonly db: DatabaseInstance) {}

  private createJsonlTransformer() {
    return new Transform({
      writableObjectMode: true,
      transform(chunk, encoding, callback) {
        this.push(`${JSON.stringify(chunk)}\n`);
        callback();
      },
    });
  }
}
