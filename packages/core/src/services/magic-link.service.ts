import { randomBytes } from 'node:crypto';
import type { UnitOfWork } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import type { RedisService } from '../infrastructure/redis/services/redis.service';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { GET_AND_DEL_LUA } from '../infrastructure/redis/utils/scripts';

type Payload = {
  email: string;
  tenantId: string;
};

export class MagicLinkService {
  private readonly tokenExpirySeconds = 900;

  constructor(
    private readonly uow: UnitOfWork,
    private readonly redis: RedisService,
  ) {}

  async createToken(email: string, tenantId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const payload: Payload = {
      email,
      tenantId,
    };

    await this.redis.set(
      CacheKeys.auth.magicLink(token),
      JSON.stringify(payload),
      this.tokenExpirySeconds,
    );
    return token;
  }

  async verifyToken(token: string): Promise<Payload> {
    const result = await this.redis.eval(GET_AND_DEL_LUA, [CacheKeys.auth.magicLink(token)], []);

    if (!result || result === undefined) throw new ApiError('AUTH.INVALID_SESSION');

    return JSON.parse(result) as Payload;
  }
}
