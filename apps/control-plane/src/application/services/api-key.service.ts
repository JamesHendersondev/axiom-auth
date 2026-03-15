import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseInstance } from '@axiom/database';
import { schema } from '@axiom/database';
import { inject, singleton } from 'tsyringe';

type GenerateResult = {
  rawKey: string;
  record: typeof schema.apiKeys.$inferSelect;
};

@singleton()
export class ApiKeyService {
  constructor(@inject('database') private readonly db: DatabaseInstance) {}

  private hashKey(data: string) {
    return createHash('sha256').update(data).digest('hex');
  }

  async generate(tenantId: string, name: string): Promise<GenerateResult> {
    const rawKey = `ax_live_${randomBytes(32).toString('hex')}`;
    const preview = `ax_live_********${rawKey.slice(-4)}`;
    const hash = this.hashKey(rawKey);

    const [res] = await this.db
      .insert(schema.apiKeys)
      .values({
        tenantId,
        name,
        keyHash: hash,
        keyPreview: preview,
      })
      .returning();

    return { rawKey, record: res };
  }
}
