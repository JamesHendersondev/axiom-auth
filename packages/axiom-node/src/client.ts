import type { JWK } from 'jose';
import { LRUCache } from 'lru-cache';

export interface AxiomClientOptions {
  issuerUrl: string;
  tenantId: string;
}

export class AxiomClient {
  private readonly jwksCache: LRUCache<string, JWK>;

  constructor(private readonly options: AxiomClientOptions) {
    this.jwksCache = new LRUCache({
      max: 10,
      ttl: 1000 * 60 * 60,
    });

    this.options.issuerUrl = options.issuerUrl.replace(/\/$/, '');
  }

  private async fetchJwks(): Promise<void> {
    const url = `${this.options.issuerUrl}/.well-known/jwks.json`;

    try {
      const response = await fetch(url, {
        headers: {
          'X-Tenant-Id': this.options.tenantId,
          'User-Agent': 'axiom-node-sdk/0.0.1',
        },
      });

      if (!response.ok) {
        throw new Error(`Axiom SDK: Failed to fetch JWKS (${response.status})`);
      }

      const body = (await response.json()) as {
        data: { keys: JWK[] };
      };

      if (!body.data?.keys) {
        throw new Error('Axiom SDK: Invalid JWKS response format');
      }

      for (const key of body.data.keys) {
        if (key.kid) {
          this.jwksCache.set(key.kid, key);
        }
      }
    } catch (error) {
      throw new Error(
        `Axiom SDK: Identity verification unavailable. Could not reach ${url}. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  protected async getPublicKey(kid: string): Promise<JWK> {
    const cachedKey = this.jwksCache.get(kid);

    if (cachedKey) {
      return cachedKey;
    }

    await this.fetchJwks();

    const freshKey = this.jwksCache.get(kid);
    if (!freshKey) {
      throw new Error(
        `Axiom SDK: Unknown Key ID (kid: ${kid}). The token may be forged or extremely old.`,
      );
    }

    return freshKey;
  }
}
