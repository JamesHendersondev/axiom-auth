import { logger } from '@axiom/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SendEmailOptions } from '../email-provider.interface';
import { ConsoleEmailProvider } from './console-email.provider';

vi.mock('@axiom/utils', () => ({
  logger: {
    info: vi.fn(),
  },
}));

describe('ConsoleEmailProvider', () => {
  let provider: ConsoleEmailProvider;

  beforeEach(() => {
    provider = new ConsoleEmailProvider();
    vi.clearAllMocks();
  });

  it('should log the email details to the console', async () => {
    const options: SendEmailOptions = {
      to: 'sarah@example.com',
      subject: 'Welcome to Axiom',
      html: '<h1>Hello Sarah</h1>',
      from: 'Axiom <hello@axiom.com>',
    };

    await provider.send(options);

    expect(logger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        to: options.to,
        subject: options.subject,
        from: options.from,
      }),
      expect.stringContaining('DEBUG: EMAIL SENT'),
    );
  });
});
