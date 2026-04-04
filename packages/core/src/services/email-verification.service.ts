import { randomBytes } from 'node:crypto';
import { ApiError } from '@axiom/utils';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { GET_AND_DEL_LUA } from '../infrastructure/redis/utils/scripts';

export type VerificationTokenPayload = {
  email: string;
  tenantId: string;
};

export class EmailVerificationService {
  private readonly ttlSeconds = 86400; // 24 hours

  constructor(private readonly redis: RedisService) {}

  async generateToken(email: string, tenantId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const key = CacheKeys.auth.emailVerification(token);

    const payload: VerificationTokenPayload = {
      email: email.toLowerCase().trim(),
      tenantId,
    };

    await this.redis.set(key, JSON.stringify(payload), this.ttlSeconds);
    return token;
  }

  async verifyAndConsume(token: string): Promise<VerificationTokenPayload> {
    const key = CacheKeys.auth.emailVerification(token);

    const result = await this.redis.eval(GET_AND_DEL_LUA, [key], []);

    if (!result) {
      throw new ApiError('AUTH.INVALID_SESSION');
    }

    try {
      return JSON.parse(result) as VerificationTokenPayload;
    } catch (error) {
      throw new ApiError('SYSTEM.INTERNAL_ERROR', error);
    }
  }
}
