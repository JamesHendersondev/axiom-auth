import type { UnitOfWork } from '@axiom/database';
import type { RedisService } from '@/infrastructure/redis/services/redis.service';

export class MagicLinkService {
  private readonly TOKEN_EXPIRY_SECONDS = 900;

  constructor(
    private readonly uow: UnitOfWork,
    private readonly redis: RedisService,
  ) {}

  async createToken(email: string, tenantId: string) {}

  async verifyToken(token: string) {}
}
