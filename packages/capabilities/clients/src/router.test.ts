import { describe, it, expect, vi, beforeEach } from 'vitest';
import { clientsRouter } from './router';
describe('clientsRouter capability', () => {
  let mockDb: any;
  let mockContext: any;
  beforeEach(() => {
    mockDb = {
      query: {
        users: {
          findFirst: vi.fn().mockResolvedValue({ id: 'uuid-user-123', clerkId: 'user-123' }),
        },
        tenants: {
          findFirst: vi.fn().mockResolvedValue({ id: 'uuid-tenant-123', clerkOrgId: 'tenant-123' }),
        },
        tenantMemberships: {
          findFirst: vi.fn().mockResolvedValue({
            tenantId: 'uuid-tenant-123',
            userId: 'uuid-user-123',
            role: 'OWNER',
          }),
        },
      },
      select: vi.fn().mockImplementation(() => {
        return {
          from: vi.fn().mockImplementation(() => {
            return {
              where: vi
                .fn()
                .mockResolvedValue([
                  { id: 'uuid-client-1', name: 'Client One', tenantId: 'tenant-123' },
                ]),
            };
          }),
        };
      }),
      insert: vi.fn().mockImplementation(() => {
        return {
          values: vi.fn().mockImplementation(() => {
            return {
              returning: vi
                .fn()
                .mockResolvedValue([
                  { id: 'uuid-new-client', name: 'New Client', tenantId: 'tenant-123' },
                ]),
            };
          }),
        };
      }),
      update: vi.fn().mockImplementation(() => {
        return {
          set: vi.fn().mockImplementation(() => {
            return {
              where: vi.fn().mockImplementation(() => {
                return {
                  returning: vi
                    .fn()
                    .mockResolvedValue([
                      { id: 'uuid-updated-client', name: 'Updated Client', tenantId: 'tenant-123' },
                    ]),
                };
              }),
            };
          }),
        };
      }),
    };
    mockContext = {
      userId: 'user-123',
      tenantId: 'tenant-123',
      db: mockDb,
    };
  });
  it('lists clients filtered by tenantId', async () => {
    const caller = clientsRouter.createCaller(mockContext);
    const result = await caller.listClients();
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Client One');
    expect(mockDb.select).toHaveBeenCalled();
  });
  it('creates client successfully', async () => {
    const caller = clientsRouter.createCaller(mockContext);
    const result = await caller.createClient({ name: 'New Client' });
    expect(result.id).toBe('uuid-new-client');
    expect(result.name).toBe('New Client');
    expect(mockDb.insert).toHaveBeenCalled();
  });
  it('updates client name successfully', async () => {
    const caller = clientsRouter.createCaller(mockContext);
    const result = await caller.updateClient({
      id: '00000000-0000-0000-0000-000000000000',
      name: 'Updated Client',
    });
    expect(result.name).toBe('Updated Client');
    expect(mockDb.update).toHaveBeenCalled();
  });
  it('soft deletes client successfully', async () => {
    const caller = clientsRouter.createCaller(mockContext);
    const result = await caller.deleteClient({ id: '00000000-0000-0000-0000-000000000000' });
    expect(result.id).toBe('uuid-updated-client');
    expect(mockDb.update).toHaveBeenCalled();
  });
});
