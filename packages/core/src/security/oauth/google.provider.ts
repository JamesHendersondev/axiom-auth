import type { OauthProviderType } from './provider.interface';

export class OauthProvider implements OauthProviderType {
  private clientId: string;
  private redirectUri: string;

  constructor(clientId: string, clientSecret: string, redirectUri: string) {
    this.clientId = clientId;
    this.redirectUri = redirectUri;
  }

  getAuthUrl(state: string): string {
    const baseUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state: state,
    });

    return `${baseUrl}?${params.toString()}`;
  }
}
