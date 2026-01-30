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
}
