import { redisConstants } from '@/constants';
import type { RedisService } from '@/infrastructure/redis/redis.service';

export interface StreamHandler {
  handle(eventName: string, payload: unknown, messageId: string): Promise<void>;
}

export class StreamConsumer {
  private readonly redis: RedisService;
  private readonly streamKey: string;
  private readonly groupName: string;
  private readonly consumerName: string;
  private readonly handler: StreamHandler;

  constructor(
    redis: RedisService,
    streamKey: string,
    groupName: string,
    consumerName: string,
    handler: StreamHandler,
  ) {
    this.redis = redis;
    this.streamKey = streamKey;
    this.groupName = groupName;
    this.consumerName = consumerName;
    this.handler = handler;
  }

  async init(): Promise<void> {
    try {
      await this.redis.client.xgroup('CREATE', this.streamKey, this.groupName, '0', 'MKSTREAM');
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (!error.message.includes('BUSYGROUP')) throw error;
      }
    }
  }

  async process(): Promise<void> {
    const res = (await this.redis.client.xreadgroup(
      'GROUP' as const,
      this.groupName,
      this.consumerName,
      'COUNT' as const,
      1,
      'BLOCK' as const,
      2000,
      'STREAMS' as const,
      this.streamKey,
      '>' as const,
    )) as [string, [string, string[]][]][] | null;

    if (!res || res.length === 0) return;

    res[0][1].forEach(async ([id, fields]) => {
      if (fields.findIndex((f) => f === 'data')) {
        await this.handler.handle(redisConstants.stream.authEvents, JSON.parse(fields[1]), id);

        await this.redis.client.xack(redisConstants.stream.authEvents, this.groupName, id);
      }
    });
  }
}
