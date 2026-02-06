import { argon2id, argon2Verify } from 'hash-wasm';

export class PasswordService {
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
    return argon2Verify({
      hash: storedHash,
      password: plainText,
      secret: this.pepper,
    });
  }
}
