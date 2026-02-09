import { describe, expect, it } from 'vitest';
import { PasswordService } from './password.service';

describe('ModuleName', () => {
  const service = new PasswordService('test-pepper-secret');

  it('should generate unique salts for the same PasswordService', async () => {
    const hash1 = await service.hash('password123');
    const hash2 = await service.hash('password123');

    expect(hash1).not.toBe(hash2);
  });

  it('should verify a correct password', async () => {
    const hash = await service.hash('password123');
    expect(await service.verify(hash, 'password123')).toBe(true);
  });

  it('should reject an incorrect password', async () => {
    const hash = await service.hash('password123');
    expect(await service.verify(hash, 'password12')).toBe(false);
  });

  it('should return false for malformed or corrupted hashes', async () => {
    expect(await service.verify('not-a-valid-argon-hash', 'some-password')).toBe(false);
  });

  it('should handle empty password strings', async () => {
    await expect(service.hash('')).rejects.toThrow('Password must be specified');
  });
});
