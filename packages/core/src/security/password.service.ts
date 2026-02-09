/** biome-ignore-all lint/security/noSecrets: hardcoded dummy Argon2id hash used only for timing-safe verification */

import { argon2id, argon2Verify } from 'hash-wasm';

export class PasswordService {
  public readonly dummyHash: string =
    '$argon2id$v=19$m=65536,t=3,p=1$c29tZXNhbHQ$Rdesc8yvY6S99K/9Xp3zG5Y8Z4Wb9P8z';

  constructor(private readonly pepper: string) {}

  async hash(plainText: string): Promise<string> {
    return await argon2id({
      salt: crypto.getRandomValues(new Uint8Array(16)),
      password: plainText,
      parallelism: 1,
      iterations: 3,
      memorySize: 65536,
      hashLength: 32,
      outputType: 'encoded',
      secret: this.pepper,
    });
  }

  async verify(storedHash: string, plainText: string): Promise<boolean> {
    try {
      return await argon2Verify({
        hash: storedHash,
        password: plainText,
        secret: this.pepper,
      });
    } catch {
      return false;
    }
  }
}
