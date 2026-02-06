/** biome-ignore-all lint/suspicious/noExplicitAny: Allowing Any Type for Redis interface */
import { logger } from '@axiom/utils';

export interface AxiomRedisAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttl?: number): Promise<void>;
  del(key: string): Promise<number>;

  eval(script: string, keys: string[], args: (string | number)[]): Promise<any>;

  xadd(key: string, id: string, fields: Record<string, string>): Promise<string>;
  xreadgroup(group: string, consumer: string, key: string, id: string): Promise<any[]>;
  xack(key: string, group: string, id: string): Promise<void>;
  xgroupCreate(key: string, group: string): Promise<void>;
  xlen(key: string): Promise<number>;

  quit(): Promise<void>;
}

export class RedisService {
  constructor(private readonly adapter: AxiomRedisAdapter) {
    logger.debug(`[Redis] Service initialized via adapter.`);
  }

  async get(key: string) {
    return this.adapter.get(key);
  }
  async set(key: string, value: string, ttl?: number) {
    return this.adapter.set(key, value, ttl);
  }
  async del(key: string) {
    return this.adapter.del(key);
  }

  get client() {
    return this.adapter;
  }

  async quit() {
    return this.adapter.quit();
  }
}
