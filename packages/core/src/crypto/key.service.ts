import { createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';
import { KeyAlgorithm, KeyStatus, KMS_CONFIG } from '@axiom/config';
import type { KeyRepository, UnitOfWork } from '@axiom/database';
import { BaseError, logger } from '@axiom/utils';
import { exportJWK, generateKeyPair, type JWK } from 'jose';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';

type JwkCompat = JWK & { [key: string]: unknown };

type RotatableRepository = KeyRepository & { unitOfWork: UnitOfWork };

export class KeyService {
  constructor(
    private readonly repo: KeyRepository,
    private readonly redis: RedisService,
  ) {}

  async generateKey(
    status: 'active' | 'standby' | 'retired' = KeyStatus.ACTIVE,
  ): Promise<{ kid: string }> {
    const { privateKey, publicKey } = await generateKeyPair(KeyAlgorithm.EdDSA, {
      extractable: true,
    });
    const kid = crypto.randomUUID();

    const privateJwk = await exportJWK(privateKey);
    const publicJwk = await exportJWK(publicKey);

    privateJwk.kid = kid;
    publicJwk.kid = kid;

    return await this.repo.create({
      id: kid,
      publicKey: JSON.stringify(publicJwk),
      privateKey: JSON.stringify(privateJwk),
      algorithm: KeyAlgorithm.EdDSA,
      status,
      createdAt: new Date(),
    });
  }

  async getPrivateKey(kid?: string): Promise<{ key: KeyObject; kid: string }> {
    const cacheKey = kid ? CacheKeys.kms.privateKey(kid) : CacheKeys.kms.activePrivateKey();

    let cached: string | null = null;

    try {
      cached = await this.redis.get(cacheKey);
    } catch (error) {
      logger.error({ err: error }, 'Redis Cache Fetch Failed');
    }

    if (cached) {
      const parsed = JSON.parse(cached) as JWK;
      return {
        key: createPrivateKey({ key: parsed as JwkCompat, format: 'jwk' }),
        kid: parsed.kid as string,
      };
    }

    const record = kid ? await this.repo.findById(kid) : await this.repo.findActiveKey();

    if (!record) {
      throw new BaseError(`KeyService: No key found (${kid || 'active'})`);
    }

    try {
      await this.redis.set(cacheKey, record.privateKey, KMS_CONFIG.CACHE_TTL.PRIVATE_KEY);
    } catch (err) {
      logger.warn({ err }, 'Failed to update private key cache');
    }

    const jwk = JSON.parse(record.privateKey) as JWK;

    return {
      key: createPrivateKey({ key: jwk as JwkCompat, format: 'jwk' }),
      kid: record.id,
    };
  }

  async getPublicKey(kid: string): Promise<KeyObject> {
    const cacheKey = CacheKeys.kms.publicKey(kid);

    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return createPublicKey({
        key: JSON.parse(cached) as JwkCompat,
        format: 'jwk',
      });
    }

    const record = await this.repo.findById(kid);
    if (!record) throw new BaseError('Public key not found');

    try {
      await this.redis.set(cacheKey, record.publicKey, KMS_CONFIG.CACHE_TTL.PUBLIC_KEY);
    } catch (err) {
      logger.warn({ err }, 'Failed to update public key cache');
    }

    return createPublicKey({
      key: JSON.parse(record.publicKey) as JwkCompat,
      format: 'jwk',
    });
  }

  async getJwks() {
    const cacheKey = CacheKeys.kms.jwks();
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const publicKeys = await this.repo.findAllPublicKeys();
    const jwks = { keys: publicKeys.map((pk) => JSON.parse(pk)) };

    try {
      await this.redis.set(cacheKey, JSON.stringify(jwks), KMS_CONFIG.CACHE_TTL.JWKS);
    } catch (err) {
      logger.warn({ err }, 'Failed to update JWKS cache');
    }

    return jwks;
  }

  async rotateKeys(recordKey?: string): Promise<{ kid: string } | undefined | boolean> {
    const lockKey = CacheKeys.kms.rotationLock();

    const acquired = await this.redis.setnx(lockKey, 'locked', 30);

    if (!acquired) {
      logger.debug('[KeyService] Rotation lock held by another instance. Skipping.');
      return false;
    }

    try {
      const activeKey = await this.repo.findActiveKey(recordKey);

      if (!activeKey) {
        await this.generateKey(KeyStatus.ACTIVE);
        return;
      }

      const createdAt = new Date(activeKey.createdAt).getTime();
      const diffDays = (Date.now() - createdAt) / (1000 * 60 * 60 * 24);

      if (diffDays < KMS_CONFIG.ROTATION_INTERVAL_DAYS) {
        return false;
      }

      logger.info('[KeyService] Rotating active signing key...');

      const { privateKey, publicKey } = await generateKeyPair(KeyAlgorithm.EdDSA, {
        extractable: true,
      });

      const kid = crypto.randomUUID();
      const privateJwk = await exportJWK(privateKey);
      const publicJwk = await exportJWK(publicKey);

      privateJwk.kid = kid;
      publicJwk.kid = kid;

      const rotatableRepo = this.repo as RotatableRepository;

      const newKey = await rotatableRepo.rotateKey(
        {
          id: kid,
          publicKey: JSON.stringify(publicJwk),
          privateKey: JSON.stringify(privateJwk),
          algorithm: KeyAlgorithm.EdDSA,
          status: 'active',
          createdAt: new Date(),
        },
        activeKey.id,
      );

      await Promise.allSettled([
        this.redis.del(CacheKeys.kms.activePrivateKey()),
        this.redis.del(CacheKeys.kms.jwks()),
      ]);

      return { kid: newKey.id };
    } catch (err) {
      logger.error({ err }, '[KeyService] Critical failure during key rotation');
      throw err;
    } finally {
      await this.redis
        .del(lockKey)
        .catch((err) => logger.error({ err }, '[KeyService] Failed to release rotation lock'));
    }
  }
}
