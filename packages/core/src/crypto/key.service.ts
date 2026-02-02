import type { KeyRepository } from '@axiom/database';
import { exportJWK, generateKeyPair } from 'jose';
import type { RedisService } from '@/infrastructure/redis/redis.service';

export class KeyService {
  constructor(
    private readonly repo: KeyRepository,
    private readonly redis: RedisService,
  ) {}

  async generateKey(status = 'active'): Promise<void> {
    const { privateKey, publicKey } = await generateKeyPair('EdDSA');
    const kid = crypto.randomUUID();

    const privateJwk = await exportJWK(privateKey);
    const publicJwk = await exportJWK(publicKey);

    privateJwk.kid = kid;
    publicJwk.kid = kid;

    await this.repo.create({
      id: kid,
      publicKey: JSON.stringify(publicJwk),
      privateKey: JSON.stringify(privateJwk),
      algorithm: 'EdDSA',
      status,
    });
  }
}
