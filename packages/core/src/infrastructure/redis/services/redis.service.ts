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
  setnx(key: string, value: string, ttl: number): Promise<boolean>;
  quit(): Promise<void>;
}

export class RedisService {
  private readonly prefix?: string;

  constructor(
    private readonly adapter: AxiomRedisAdapter,
    prefix?: string,
  ) {
    this.prefix = prefix;
    if (typeof logger?.debug === 'function') {
      logger.debug(`[Redis] Service initialized via adapter. Prefix: ${this.prefix || 'none'}`);
    }
  }

  private getKey(key: string) {
    return this.prefix ? `${this.prefix}:${key}` : key;
  }

  async get(key: string) {
    return this.adapter.get(this.getKey(key));
  }

  async set(key: string, value: string, ttl?: number) {
    return this.adapter.set(this.getKey(key), value, ttl);
  }

  async setnx(key: string, value: string, ttl: number): Promise<boolean> {
    return this.adapter.setnx(this.getKey(key), value, ttl);
  }

  async del(key: string) {
    return this.adapter.del(this.getKey(key));
  }

  async eval(script: string, keys: string[], args: (string | number)[]) {
    const prefixedKeys = keys.map((k) => this.getKey(k));
    return this.adapter.eval(script, prefixedKeys, args);
  }

  async xadd(key: string, id: string, fields: Record<string, string>) {
    return this.adapter.xadd(this.getKey(key), id, fields);
  }

  async xreadgroup(group: string, consumer: string, key: string, id: string) {
    return this.adapter.xreadgroup(group, consumer, this.getKey(key), id);
  }

  async xack(key: string, group: string, id: string) {
    return this.adapter.xack(this.getKey(key), group, id);
  }

  async xgroupCreate(key: string, group: string) {
    return this.adapter.xgroupCreate(this.getKey(key), group);
  }

  async xlen(key: string) {
    return this.adapter.xlen(this.getKey(key));
  }

  get client() {
    return this.adapter;
  }

  async quit() {
    return this.adapter.quit();
  }
}
