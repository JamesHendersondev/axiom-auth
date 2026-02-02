import type { KeyRepository } from '@axiom/database';
import { BaseError } from '@axiom/utils';
import { exportJWK, generateKeyPair, importJWK, type JWK } from 'jose';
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

  async getPrivateKey(
    kid?: string,
  ): Promise<{ key: CryptoKey | Uint8Array<ArrayBufferLike>; kid: string }> {
    const cacheKey = kid ? `key:private:${kid}` : 'key:private:active';
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      const parsed = JSON.parse(cached) as JWK;
      return {
        key: await importJWK(parsed, 'EdDSA'),
        kid: parsed.kid as string,
      };
    }

    const record = kid ? await this.repo.findById(kid) : await this.repo.findActiveKey();

    if (!record) {
      throw new BaseError(`KeyService: No key found (${kid || 'active'})`);
    }

    await this.redis.set(cacheKey, record.privateKey, 3600);

    const jwk = JSON.parse(record.privateKey) as JWK;
    return { key: await importJWK(jwk, 'EdDSA'), kid: record.id };
  }

  async getPublicKey(kid: string): Promise<CryptoKey | Uint8Array<ArrayBufferLike>> {
    const cacheKey = `key:public:${kid}`;

    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return await importJWK(JSON.parse(cached), 'EdDSA');
    }

    const record = await this.repo.findById(kid);
    if (!record) throw new BaseError('Public key not found');

    await this.redis.set(cacheKey, record.publicKey, 86400);
    return await importJWK(JSON.parse(record.publicKey), 'EdDSA');
  }

  async getJwks() {
    const cacheKey = 'keys:jwks';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const publicKeys = await this.repo.findAllPublicKeys();
    const jwks = { keys: publicKeys.map((pk) => JSON.parse(pk)) };

    await this.redis.set(cacheKey, JSON.stringify(jwks), 3600);
    return jwks;
  }
}
