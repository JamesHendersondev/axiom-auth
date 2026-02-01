import { randomUUID } from 'node:crypto';
import type { RedisService } from '@/infrastructure/redis/redis.service';
import { SLIDING_WINDOW_LUA } from '@/infrastructure/redis/scripts';

export class RateLimitService {
  readonly redisService: RedisService;
  constructor(redisService: RedisService) {
    this.redisService = redisService;
  }

  async checkLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    const windowMs: number = windowSeconds * 1000;
    const now = Date.now();
    const memberId: string = randomUUID();

    const result = await this.redisService.client.eval(
      SLIDING_WINDOW_LUA,
      1,
      key,
      limit.toString(),
      windowMs.toString(),
      now.toString(),
      memberId,
    );

    return result === 1;
  }
}
