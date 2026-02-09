import type { OutboxRepository } from '@axiom/database';
import { redisConstants } from '../constants';
import type { StreamProducer } from '../infrastructure/redis/messaging/stream.producer';

export class OutboxSweeperService {
  constructor(
    private readonly repo: OutboxRepository,
    private readonly producer: StreamProducer,
  ) {}

  async sweep(limit = 100) {
    const events = await this.repo.findStalePending(limit);
    if (events.length === 0) return;

    for (const event of events) {
      try {
        await this.producer.publish(
          redisConstants.stream.authEvents,
          event.eventName,
          event.payload as object,
        );
        await this.repo.markProcessed([event.id]);
      } catch {
        //
      }
    }
  }
}
