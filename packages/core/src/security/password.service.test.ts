import { describe, expect, it } from 'vitest';
import { PasswordService } from './password.service';

describe('ModuleName', () => {
  const service = new PasswordService('test-pepper-secret');

  it('should generate unique salts for the same PasswordService', async () => {
    const hash1 = service.hash('password123');
    const hash2 = service.hash('password123');

    expect(hash1).not.toBe(hash2);
  });
});
