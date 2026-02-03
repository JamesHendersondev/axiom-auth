import { logger } from '@axiom/utils';

export interface AxiomRedisClient {
  // biome-ignore lint/suspicious/noExplicitAny: It's Okay for use Any type for this redis Client.
  get(key: string): Promise<string | null | any>;
  // biome-ignore lint/suspicious/noExplicitAny: It's Okay for use Any type for this redis Client.
  set(key: string, value: string, options?: { ex?: number }): Promise<any>;
  // biome-ignore lint/suspicious/noExplicitAny: It's Okay for use Any type for this redis Client.
  setex?(key: string, seconds: number, value: string): Promise<any>;
  del(key: string): Promise<number>;
  status?: string;
  // biome-ignore lint/suspicious/noExplicitAny: It's Okay for use Any type for this redis Client.
  quit?(): Promise<any>;
  disconnect?(): void;
}

export class RedisService {
  constructor(
    public readonly client: AxiomRedisClient,
    private readonly connectionString: string,
  ) {
    logger.debug(`[Redis] Initialized for ${this.connectionString.substring(0, 15)}...`);
  }

  async get(key: string): Promise<string | null> {
    try {
      const result = await this.client.get(key);
      if (result !== null && typeof result === 'object') {
        return JSON.stringify(result);
      }
      return result;
    } catch (err) {
      logger.error({ err, key }, '[Redis] Error getting key');
      throw err;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl && ttl > 0) {
        if (typeof this.client.setex === 'function') {
          await this.client.setex(key, ttl, value);
        } else {
          await this.client.set(key, value, { ex: ttl });
        }
      } else {
        await this.client.set(key, value);
      }
    } catch (err) {
      logger.error({ err, key }, '[Redis] Error setting key');
      throw err;
    }
  }

  async del(key: string): Promise<number> {
    try {
      return await this.client.del(key);
    } catch (err) {
      logger.error({ err, key }, '[Redis] Error deleting key');
      throw err;
    }
  }

  isReady(): boolean {
    if (this.client.status) {
      return this.client.status === 'ready';
    }
    return true;
  }

  async quit(): Promise<void> {
    if (this.client.quit) {
      await this.client.quit();
    }
  }

  disconnect(): void {
    if (this.client.disconnect) {
      this.client.disconnect();
    }
  }
}
