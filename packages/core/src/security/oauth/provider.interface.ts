export interface OauthUser {
  id: string;
  email: string;
}

export interface OauthProvider {
  getAuthUrl(state: string): string;
  exchangeCode(code: string): Promise<string>;
  getUserProfile(accessToken: string): Promise<OauthUser>;
}
