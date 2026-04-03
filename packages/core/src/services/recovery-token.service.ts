import { randomBytes } from 'node:crypto';
import { ApiError } from '@axiom/utils';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { GET_AND_DEL_LUA } from '../infrastructure/redis/utils/scripts';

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

  async verifyAndConsume(token: string): Promise<RecoveryTokenPayload> {
    const key = CacheKeys.auth.recovery(token);

    const result = await this.redis.eval(GET_AND_DEL_LUA, [key], []);

    if (!result) {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    try {
      return JSON.parse(result) as RecoveryTokenPayload;
    } catch (error) {
      throw new ApiError('SYSTEM.INTERNAL_ERROR', error);
    }
  }
}
