/** biome-ignore-all lint/style/useNamingConvention: required By GitHub. */
import { ApiError } from '@axiom/utils';
import type { OauthProvider, OauthUser } from './provider.interface';

export class GitHubOAuthProvider implements OauthProvider {
  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
    private readonly redirectUri: string,
  ) {}

  getAuthUrl(state: string): string {
    const baseUrl = 'https://github.com/login/oauth/authorize';
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      state,
      scope: 'read:user user:email',
      allow_signup: 'true',
    });

    return `${baseUrl}?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<string> {
    try {
      const response = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'Axiom-Auth-Edge',
        },
        body: JSON.stringify({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code,
          redirect_uri: this.redirectUri,
        }),
      });

      if (!response.ok) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'GitHub Token Exchange Failed');
      }

      const data = (await response.json()) as { access_token: string; error?: string };

      if (data.error || !data.access_token) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', `GitHub OAuth Error: ${data.error}`);
      }

      return data.access_token;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
}
