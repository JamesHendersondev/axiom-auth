import { keys, type UnitOfWork } from '@axiom/database';
import { exportJWK, generateKeyPair } from 'jose';
import type { RedisService } from '@/infrastructure/redis/redis.service';

export class KeyService {
  private db: UnitOfWork;
  private redis: RedisService;

  constructor(db: UnitOfWork, redis: RedisService) {
    this.db = db;
    this.redis = redis;
  }

  async generateKey(status = 'active'): Promise<void> {
    const key = await generateKeyPair('EdDSA');

    const jwkKeys = {
      private: {
        kid: crypto.randomUUID(),
        key: await exportJWK(key.privateKey),
      },
      public: { kid: crypto.randomUUID(), key: await exportJWK(key.publicKey) },
    };

    await this.db.execute(async (scope) => {
      return await scope.db
        .insert(keys)
        .values({
          id: crypto.randomUUID(),
          publicKey: JSON.stringify(jwkKeys.public),
          privateKey: JSON.stringify(jwkKeys.private),
          algorithm: 'EdDSA',
          status,
        })
        .returning();
    });
  }
}
