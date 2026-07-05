import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getAuthFromHeaders, verifySvixSignature, tenantProcedure } from './index';
import { TRPCError } from '@trpc/server';
import { users, tenants } from '@matters/db';

vi.mock('svix', () => {
  return {
    Webhook: vi.fn().mockImplementation(function (secret: string) {
      return {
        verify: vi.fn().mockImplementation((payload: string) => {
          if (secret === 'correct_secret') {
            return JSON.parse(payload);
          }
          throw new Error('Invalid signature');
        }),
      };
    }),
  };
});

describe('core utils', () => {
  describe('getAuthFromHeaders', () => {
    it('extracts auth from headers placeholder', () => {
      const auth = getAuthFromHeaders({ authorization: 'Bearer dummy_token' });
      expect(auth.userId).toBe('user_123');
      expect(auth.tenantId).toBe('tenant_abc');
    });

    it('returns nulls for missing or invalid token', () => {
      const auth = getAuthFromHeaders({ authorization: 'Bearer bad' });
      expect(auth.userId).toBeNull();
      expect(auth.tenantId).toBeNull();
    });
  });

  describe('verifySvixSignature', () => {
    it('successfully verifies a payload with a valid secret', () => {
      const result = verifySvixSignature({
        payload: JSON.stringify({ event: 'test' }),
        headers: {
          'svix-id': 'id_123',
          'svix-timestamp': 'timestamp_123',
          'svix-signature': 'sig_123',
        },
        secret: 'correct_secret',
      });
      expect(result).toEqual({ event: 'test' });
    });

    it('throws error for invalid signature/secret', () => {
      expect(() => {
        verifySvixSignature({
          payload: JSON.stringify({ event: 'test' }),
          headers: {},
          secret: 'wrong_secret',
        });
      }).toThrow('Invalid signature');
    });
  });

  describe('tenantProcedure JIT Sync', () => {
    let mockDb: any;
    let mockContext: any;
    let mockNext: any;

    beforeEach(() => {
      vi.stubGlobal('fetch', vi.fn());
      process.env.CLERK_SECRET_KEY = 'test_clerk_key';

      mockDb = {
        query: {
          users: {
            findFirst: vi.fn().mockResolvedValue(null),
          },
          tenants: {
            findFirst: vi.fn().mockResolvedValue(null),
          },
          tenantMemberships: {
            findFirst: vi.fn().mockResolvedValue(null),
          },
        },
        select: vi.fn().mockImplementation(() => {
          return {
            from: vi.fn().mockImplementation(() => {
              return {
                where: vi.fn().mockResolvedValue([]),
              };
            }),
          };
        }),
        insert: vi.fn().mockImplementation(() => {
          return {
            values: vi.fn().mockImplementation(() => {
              return {
                onConflictDoUpdate: vi.fn().mockImplementation(() => {
                  return {
                    returning: vi.fn().mockReturnValue([{ id: 'uuid-returned' }]),
                  };
                }),
              };
            }),
          };
        }),
      };

      mockContext = {
        userId: 'clerk_user_123',
        tenantId: 'clerk_org_123',
        db: mockDb,
      };

      mockNext = vi.fn().mockImplementation(({ ctx }) => Promise.resolve(ctx));
    });

    it('throws FORBIDDEN if userId or tenantId is missing in context', async () => {
      mockContext.userId = null;
      const middleware = (tenantProcedure as any)._def.middlewares[1];
      await expect(
        middleware({
          ctx: mockContext,
          rawInput: {},
          path: 'test',
          type: 'query',
          next: mockNext,
        })
      ).rejects.toThrowError(new TRPCError({ code: 'FORBIDDEN', message: 'NO_ORGANIZATION' }));
    });

    it('bypasses JIT sync and proceeds directly if membership already exists locally', async () => {
      const mockUser = { id: 'uuid-user-123', clerkId: 'clerk_user_123' };
      const mockTenant = { id: 'uuid-tenant-123', clerkOrgId: 'clerk_org_123' };
      const mockMembership = {
        tenantId: 'uuid-tenant-123',
        userId: 'uuid-user-123',
        role: 'ADMIN',
      };

      mockDb.query.users.findFirst.mockResolvedValue(mockUser);
      mockDb.query.tenants.findFirst.mockResolvedValue(mockTenant);
      mockDb.query.tenantMemberships.findFirst.mockResolvedValue(mockMembership);

      const middleware = (tenantProcedure as any)._def.middlewares[1];
      const resContext = await middleware({
        ctx: mockContext,
        rawInput: {},
        path: 'test',
        type: 'query',
        next: mockNext,
      } as any);

      expect(resContext.userId).toBe('uuid-user-123');
      expect(resContext.tenantId).toBe('uuid-tenant-123');
      expect(resContext.role).toBe('ADMIN');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('triggers JIT sync fetches and inserts if membership is missing locally', async () => {
      // Mock Clerk user fetch
      const mockClerkUserResponse = {
        id: 'clerk_user_123',
        primary_email_address_id: 'email_id',
        email_addresses: [{ id: 'email_id', email_address: 'user@example.com' }],
      };
      // Mock Clerk org fetch
      const mockClerkOrgResponse = {
        id: 'clerk_org_123',
        name: 'Matters Org',
      };
      // Mock Clerk membership fetch
      const mockClerkMembershipResponse = [
        {
          public_user_data: { user_id: 'clerk_user_123' },
          role: 'org:admin',
        },
      ];

      vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
        let val: any = {};
        if (url.includes('/users/')) val = mockClerkUserResponse;
        else if (url.includes('/organizations/clerk_org_123/memberships'))
          val = mockClerkMembershipResponse;
        else if (url.includes('/organizations/')) val = mockClerkOrgResponse;

        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(val),
        } as any);
      });

      mockDb.insert = vi.fn().mockImplementation((table: any) => {
        const id =
          table === users
            ? 'uuid-user-jit'
            : table === tenants
              ? 'uuid-tenant-jit'
              : 'uuid-returned';
        return {
          values: vi.fn().mockImplementation(() => {
            return {
              onConflictDoUpdate: vi.fn().mockImplementation(() => {
                return {
                  returning: vi.fn().mockReturnValue([{ id }]),
                };
              }),
            };
          }),
        };
      });

      // Mock DB read on retry for tenantMemberships
      mockDb.query.tenantMemberships.findFirst.mockImplementation(() => {
        return Promise.resolve({
          tenantId: 'uuid-tenant-jit',
          userId: 'uuid-user-jit',
          role: 'ADMIN',
        });
      });

      const middleware = (tenantProcedure as any)._def.middlewares[1];
      const resContext = await middleware({
        ctx: mockContext,
        rawInput: {},
        path: 'test',
        type: 'query',
        next: mockNext,
      } as any);

      expect(global.fetch).toHaveBeenCalledTimes(3);
      expect(mockDb.insert).toHaveBeenCalled();
      expect(resContext.userId).toBe('uuid-user-jit');
      expect(resContext.tenantId).toBe('uuid-tenant-jit');
      expect(resContext.role).toBe('ADMIN');
    });
  });
});
