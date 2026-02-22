import { ApiError } from '@axiom/utils';
import { GitHubOAuthProvider } from './github.provider';
import { GoogleOAuthProvider } from './google.provider';
import type { OauthProvider } from './provider.interface';

export interface ProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export const getOauthProvider = (name: string, config: ProviderConfig): OauthProvider => {
  const normalizedName = name.toLowerCase().trim();

  switch (normalizedName) {
    case 'google':
      return new GoogleOAuthProvider(config.clientId, config.clientSecret, config.redirectUri);
    case 'github':
      return new GitHubOAuthProvider(config.clientId, config.clientSecret, config.redirectUri);
    default:
      throw new ApiError('SYSTEM.INTERNAL_ERROR', `Unsupported OAuth provider: ${name}`);
  }
};
