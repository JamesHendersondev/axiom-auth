/** biome-ignore-all lint/security/noSecrets: hardcoded dummy Argon2id hash used only for timing-safe verification */

import { argon2id, argon2Verify } from 'hash-wasm';

export class PasswordService {
  private readonly dummyHash = '$argon2id$v=19$m=65536,t=3,p=1$c29tZXNhbHQ$RBN6S86vO/p7S7T/B6U8IA';

  constructor(private readonly pepper: string) {}

  private normalize(input: string): string {
    return input.trim();
  }

  async hash(plainText: string): Promise<string> {
    return await argon2id({
      salt: crypto.getRandomValues(new Uint8Array(16)),
      password: this.normalize(plainText),
      parallelism: 1,
      iterations: 3,
      memorySize: 65536,
      hashLength: 32,
      outputType: 'encoded',
      secret: this.pepper,
    });
  }

  async verify(storedHash: string, plainText: string): Promise<boolean> {
    return argon2Verify({
      hash: storedHash,
      password: this.normalize(plainText),
      secret: this.pepper,
    });
  }

  getDummyHash(): string {
    return this.dummyHash;
  }
}
