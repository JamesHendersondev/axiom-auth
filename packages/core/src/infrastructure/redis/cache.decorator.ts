import type { RedisService } from './redis.service';

export const Cacheable = (ttlSeconds: number, keyPrefix?: string) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const instance = this as { redis: RedisService };

      if (!instance.redis || typeof instance.redis.get !== 'function') {
        console.warn(
          `[Cacheable] Redis dependency missing on class ${target.constructor.name}. Skipping cache.`,
        );
        return originalMethod.apply(this, args);
      }

      const className = target.constructor.name;
      const argsHash = JSON.stringify(args);

      const key = `${keyPrefix || 'cache'}:${className}:${propertyKey}:${argsHash}`;

      try {
        const cached = await instance.redis.get(key);

        if (cached) {
          return JSON.parse(cached);
        }

        const result = await originalMethod.apply(this, args);

        if (result !== undefined) {
          await instance.redis.set(key, JSON.stringify(result), ttlSeconds);
        }

        return result;
      } catch (error) {
        console.error(`[Cacheable] Cache operation failed for key ${key}. Falling back.`, error);
        return originalMethod.apply(this, args);
      }
    };

    return descriptor;
  };
};
