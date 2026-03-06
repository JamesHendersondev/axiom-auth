import { describe, expect, it } from 'vitest';
import { createAxiomClient } from './factory';
import { UserServiceDefinition } from './generated/user_service';

describe('gRPC Contract Integrity', () => {
  it('should generate a valid client for the User Service', async () => {
    const client = createAxiomClient(UserServiceDefinition, 'http://localhost:50051');

    expect(client).toBeDefined();
    expect(client.getUser).toBeDefined();
    expect(typeof client.getUser).toBe('function');
  });
});
