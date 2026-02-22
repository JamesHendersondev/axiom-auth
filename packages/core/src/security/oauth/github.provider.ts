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
}
