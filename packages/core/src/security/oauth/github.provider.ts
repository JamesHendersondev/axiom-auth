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

  async getUserProfile(accessToken: string): Promise<OauthUser> {
    try {
      const userResponse = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'Axiom-Auth-Edge',
          Accept: 'application/json',
        },
      });

      if (!userResponse.ok) {
        throw new ApiError('SYSTEM.INTERNAL_ERROR', 'GitHub Profile Fetch Failed');
      }

      const userData = (await userResponse.json()) as { id: number; email: string | null };
      let email = userData.email;

      if (!email) {
        const emailResponse = await fetch('https://api.github.com/user/emails', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'Axiom-Auth-Edge',
            Accept: 'application/json',
          },
        });

        if (emailResponse.ok) {
          const emails = (await emailResponse.json()) as Array<{
            email: string;
            primary: boolean;
            verified: boolean;
          }>;

          const primaryEmail = emails.find((e) => e.primary && e.verified) || emails[0];
          email = primaryEmail?.email || null;
        }
      }

      if (!email) {
        throw new ApiError('AUTH.INVALID_CREDENTIALS', 'GitHub account must have a verified email');
      }

      return {
        id: userData.id.toString(),
        email: email.toLowerCase(),
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError('SYSTEM.INTERNAL_ERROR', err);
    }
  }
}
