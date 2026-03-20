import { createHmac } from 'node:crypto';
import { singleton } from 'tsyringe';

@singleton()
export class WebhookSignerService {
  async sign(payload: object, secret: string): Promise<{ signature: string; timestamp: number }> {
    const unixTimestamp: number = Math.floor(Date.now() / 1000);
    const json = JSON.stringify(payload);

    const signStr = `${unixTimestamp}.${json}`;

    const signature = createHmac('sha256', secret).update(signStr).digest('hex');

    return {
      signature,
      timestamp: unixTimestamp,
    };
  }
}
