import { describe, it, expect } from 'vitest';
import { getAuthFromHeaders } from './index';

describe('core utils', () => {
  it('extracts auth from headers placeholder', () => {
    const auth = getAuthFromHeaders({ authorization: 'Bearer dummy_token' });
    expect(auth.userId).toBe('user_123');
    expect(auth.tenantId).toBe('tenant_abc');
  });
});
