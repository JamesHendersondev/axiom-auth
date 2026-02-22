/** biome-ignore-all lint/style/useNamingConvention: required By Google. */
import { ApiError } from '@axiom/utils';
import type { OauthProvider, OauthUser } from './provider.interface';

export class GoogleOAuthProvider implements OauthProvider {
  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
    private readonly redirectUri: string,
  ) {}

  getAuthUrl(state: string): string {
    const baseUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
      access_type: 'online',
    });

    return `${baseUrl}?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<string> {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: this.clientId,
          client_secret: this.clientSecret,
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new ApiError('SYSTEM.INTERNAL_ERROR', {
          context: 'Google Token Exchange',
          status: response.status,
          details: errorBody,
        });
      }

      const data = (await response.json()) as { access_token: string };

      if (!data.access_token) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'Google response missing access_token');
      }

      return data.access_token;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
  async getUserProfile(accessToken: string): Promise<OauthUser> {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) {
        throw new ApiError(
          'SYSTEM.INTERNAL_ERROR',
          `Google Profile Fetch Failed: ${response.statusText}`,
        );
      }

      const data = (await response.json()) as {
        sub: string;
        email: string;
        email_verified?: boolean;
      };

      if (data.email_verified === false) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS', 'Google email is not verified');
      }

      if (!data.sub || !data.email) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'Google returned an incomplete profile');
      }

      return {
        id: data.sub,
        email: data.email,
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
}
