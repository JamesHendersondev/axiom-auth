import { ApiError } from '@axiom/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SendEmailOptions } from '../email-provider.interface';
import { ResendEmailProvider } from './resend-email.provider';

describe('ResendEmailProvider', () => {
  const apiKey = 're_123456789';
  const defaultFrom = 'Axiom <hello@axiom.com>';
  let provider: ResendEmailProvider;

  beforeEach(() => {
    provider = new ResendEmailProvider(apiKey, defaultFrom);
    vi.stubGlobal('fetch', vi.fn());
  });

  it('should call the Resend API with correct headers and body', async () => {
    const fetchMock = vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'email_id_123' }),
    } as Response);

    const options: SendEmailOptions = {
      to: 'sarah@example.com',
      subject: 'Welcome to Axiom',
      html: '<h1>Hello Sarah</h1>',
      from: 'Axiom <hello@axiom.com>',
    };

    await provider.send(options);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // biome-ignore lint/style/useNamingConvention: req
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: defaultFrom,
          to: options.to,
          subject: options.subject,
          html: options.html,
        }),
      }),
    );
  });

  it('should throw an ApiError if the Resend API returns a non-ok status', async () => {
    const errorResponse = { message: 'Invalid API Key', type: 'invalid_request' };

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => errorResponse,
    } as Response);

    const options: SendEmailOptions = {
      to: 'sarah@example.com',
      subject: 'Welcome to Axiom',
      html: '...',
      from: 'Axiom <hello@axiom.com>',
    };

    await expect(provider.send(options)).rejects.toThrow(ApiError);
  });

  it('should use the provided "from" override if present', async () => {
    const fetchMock = vi.mocked(fetch).mockResolvedValue({ ok: true } as Response);
    const customFrom = 'Support <support@axiom.com>';

    await provider.send({
      to: 'user@test.com',
      subject: 'Update',
      html: '...',
      from: customFrom,
    });

    const callBody = JSON.parse(fetchMock.mock.calls[0][1]?.body as string);
    expect(callBody.from).toBe(customFrom);
  });
});
