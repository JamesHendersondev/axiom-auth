import { randomUUID } from 'node:crypto';
import type { RedisService } from '../services/redis.service';
import { SLIDING_WINDOW_LUA } from '../utils/scripts';

export class RateLimitService {
  constructor(private readonly redisService: RedisService) {}

  async checkLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
    const result = await this.redisService.eval(
      SLIDING_WINDOW_LUA,
      [key],
      [limit.toString(), windowMs.toString(), Date.now().toString(), randomUUID()],
    );
    return result === 1;
  }
}
