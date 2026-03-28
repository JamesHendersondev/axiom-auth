import { randomBytes } from 'node:crypto';
import type { UnitOfWork } from '@axiom/database';
import type { RedisService } from '@/infrastructure/redis/services/redis.service';
import { CacheKeys } from '@/infrastructure/redis/utils/keys';

export class MagicLinkService {
  private readonly TOKEN_EXPIRY_SECONDS = 900;

  constructor(
    private readonly uow: UnitOfWork,
    private readonly redis: RedisService,
  ) {}

  async createToken(email: string, tenantId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const payload = {
      email,
      tenantId,
    };

    await this.redis.set(
      CacheKeys.auth.magicLink(token),
      JSON.stringify(payload),
      this.TOKEN_EXPIRY_SECONDS,
    );
    return token;
  }

  async verifyToken(token: string) {}
}
