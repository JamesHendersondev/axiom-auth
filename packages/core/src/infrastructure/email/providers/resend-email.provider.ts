/** biome-ignore-all lint/style/useNamingConvention: <explanation>lib req */
import { ApiError } from '@axiom/utils';
import type { IEmailProvider, SendEmailOptions } from '../email-provider.interface';

export class ResendEmailProvider implements IEmailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly defaultFrom: string,
  ) {}

  async send(options: SendEmailOptions): Promise<void> {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        from: options.from ? options.from : this.defaultFrom,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      }),
    });

    if (!res.ok) throw new ApiError('SYSTEM.INTERNAL_ERROR');
  }
}
