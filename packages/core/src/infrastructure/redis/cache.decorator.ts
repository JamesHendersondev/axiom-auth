import type { RedisService } from '@/infrastructure/redis/redis.service';

export const Cacheable = (ttlSeconds: number, keyPrefix?: string) => {
  const pendingRequests = new Map<string, Promise<any>>();

  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const instance = this as { redis: RedisService };
      const className = target.constructor.name;
      const argsHash = JSON.stringify(args);
      const key = `${keyPrefix || 'cache'}:${className}:${propertyKey}:${argsHash}`;

      if (instance.redis && typeof instance.redis.get === 'function') {
        try {
          const cached = await instance.redis.get(key);
          if (cached) {
            return JSON.parse(cached);
          }
        } catch (err) {
          console.error(`[Cacheable] Redis Get Error for ${key}`, err);
        }
      } else {
        console.warn(`[Cacheable] Redis dependency missing on ${className}`);
        return originalMethod.apply(this, args);
      }

      if (pendingRequests.has(key)) {
        return pendingRequests.get(key);
      }

      const executionPromise = (async () => {
        try {
          const result = await originalMethod.apply(this, args);

          if (result !== undefined) {
            await instance.redis.set(key, JSON.stringify(result), ttlSeconds);
          }

          return result;
        } catch (error) {
          throw error;
        } finally {
          pendingRequests.delete(key);
        }
      })();

      pendingRequests.set(key, executionPromise);

      return executionPromise;
    };

    return descriptor;
  };
};
