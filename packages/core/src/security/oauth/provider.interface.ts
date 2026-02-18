export interface OAuthUser {
  id: string;
  email: string;
}

export interface OAuthProvider {
  getAuthUrl(state: string): string;
  exchangeCode(code: string): Promise<string>;
  getUserProfile(accessToken: string): Promise<OAuthUser>;
}
