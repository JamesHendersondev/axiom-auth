import { randomBytes } from 'node:crypto';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';

export type RecoveryTokenPayload = {
  email: string;
  tenantId: string;
};

export class RecoveryTokenService {
  private readonly ttlSeconds = 900;

  constructor(private readonly redis: RedisService) {}

  async generateToken(email: string, tenantId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');

    const key = CacheKeys.auth.recovery(token);

    const payload: RecoveryTokenPayload = {
      email: email.toLowerCase().trim(),
      tenantId,
    };

    await this.redis.set(key, JSON.stringify(payload), this.ttlSeconds);

    return token;
  }
}
