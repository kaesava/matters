import { initTRPC, TRPCError } from '@trpc/server';
import { db, users, tenants, tenantMemberships } from '@matters/db';
import { eq, and } from 'drizzle-orm';
import { Webhook } from 'svix';

// Logger interface
export const logger = {
  info: (msg: string, meta?: unknown) => console.log(`[INFO] ${msg}`, meta || ''),
  error: (msg: string, meta?: unknown) => console.error(`[ERROR] ${msg}`, meta || ''),
};

// Auth placeholder parsing
// In a real app, this parses Clerk tokens from headers
export const getAuthFromHeaders = (headers: Record<string, string | string[] | undefined>) => {
  const authHeader = headers['authorization'];
  if (authHeader && authHeader === 'Bearer dummy_token') {
    return { userId: 'user_123', tenantId: 'tenant_abc' };
  }
  return { userId: null, tenantId: null };
};

export interface Context {
  userId: string | null;
  tenantId: string | null;
  db: typeof db;
}

const t = initTRPC.context<Context>().create({
  errorFormatter({ shape }) {
    return shape;
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'notAuthenticated' });
  }
  return next({
    ctx: {
      ...ctx,
      userId: ctx.userId,
    },
  });
});

// Enforces tenant isolation and maps/syncs Clerk context JIT
export const tenantProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (!ctx.tenantId || !ctx.userId) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'NO_ORGANIZATION',
    });
  }

  // Find local user & tenant records
  let localUser = await ctx.db.query.users.findFirst({
    where: eq(users.clerkId, ctx.userId),
  });
  let localTenant = await ctx.db.query.tenants.findFirst({
    where: eq(tenants.clerkOrgId, ctx.tenantId),
  });

  // Find local membership mapping
  let membership =
    localUser && localTenant
      ? await ctx.db.query.tenantMemberships.findFirst({
          where: and(
            eq(tenantMemberships.tenantId, localTenant.id),
            eq(tenantMemberships.userId, localUser.id)
          ),
        })
      : null;

  if (!membership) {
    // JIT (Just-In-Time) Sync Fallback
    const secretKey = process.env.CLERK_SECRET_KEY;
    if (secretKey) {
      try {
        logger.info(
          `[tenantProcedure] JIT Syncing missing membership for user ${ctx.userId} in org ${ctx.tenantId}`
        );

        // 1. Fetch & Sync User
        const userRes = await fetch(`https://api.clerk.com/v1/users/${ctx.userId}`, {
          headers: {
            Authorization: `Bearer ${secretKey}`,
            'Content-Type': 'application/json',
          },
        });
        if (userRes.ok) {
          const u = await userRes.json();
          const primaryEmailObj = u.email_addresses.find(
            (e: any) => e.id === u.primary_email_address_id
          );
          const email = primaryEmailObj
            ? primaryEmailObj.email_address
            : u.email_addresses[0]?.email_address;
          if (email) {
            const userResult = await ctx.db
              .insert(users)
              .values({
                clerkId: ctx.userId,
                email,
                createdBy: 'CLERK_JIT',
                updatedBy: 'CLERK_JIT',
              })
              .onConflictDoUpdate({
                target: users.clerkId,
                set: { email, updatedBy: 'CLERK_JIT', updatedAt: new Date() },
              })
              .returning();
            localUser = userResult[0];
          }
        }

        // 2. Fetch & Sync Tenant
        const orgRes = await fetch(`https://api.clerk.com/v1/organizations/${ctx.tenantId}`, {
          headers: {
            Authorization: `Bearer ${secretKey}`,
            'Content-Type': 'application/json',
          },
        });
        if (orgRes.ok) {
          const org = await orgRes.json();
          const tenantResult = await ctx.db
            .insert(tenants)
            .values({
              clerkOrgId: ctx.tenantId,
              name: org.name,
              createdBy: 'CLERK_JIT',
              updatedBy: 'CLERK_JIT',
            })
            .onConflictDoUpdate({
              target: tenants.clerkOrgId,
              set: { name: org.name, updatedBy: 'CLERK_JIT', updatedAt: new Date() },
            })
            .returning();
          localTenant = tenantResult[0];
        }

        // 3. Fetch & Sync Membership to resolve role
        if (localUser && localTenant) {
          const memsRes = await fetch(
            `https://api.clerk.com/v1/organizations/${ctx.tenantId}/memberships?limit=100`,
            {
              headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json',
              },
            }
          );
          if (memsRes.ok) {
            const memsObj = await memsRes.json();
            const mems = Array.isArray(memsObj) ? memsObj : memsObj.data || [];
            const userMem = mems.find((m: any) => m.public_user_data?.user_id === ctx.userId);
            if (userMem) {
              const existingMemberships = await ctx.db
                .select()
                .from(tenantMemberships)
                .where(eq(tenantMemberships.tenantId, localTenant.id));

              const role = userMem.role.replace('org:', '').toUpperCase();
              let mappedRole = role === 'MEMBER' ? 'USER' : role;
              if (
                existingMemberships.length === 0 &&
                (mappedRole === 'ADMIN' || mappedRole === 'OWNER')
              ) {
                mappedRole = 'OWNER';
              }

              await ctx.db
                .insert(tenantMemberships)
                .values({
                  tenantId: localTenant.id,
                  userId: localUser.id,
                  role: mappedRole,
                  createdBy: 'CLERK_JIT',
                  updatedBy: 'CLERK_JIT',
                })
                .onConflictDoUpdate({
                  target: [tenantMemberships.tenantId, tenantMemberships.userId],
                  set: { role: mappedRole, updatedBy: 'CLERK_JIT', updatedAt: new Date() },
                });

              membership = await ctx.db.query.tenantMemberships.findFirst({
                where: and(
                  eq(tenantMemberships.tenantId, localTenant.id),
                  eq(tenantMemberships.userId, localUser.id)
                ),
              });
            }
          }
        }
      } catch (err) {
        logger.error('[tenantProcedure] Failed to JIT sync Clerk organization/user:', err);
      }
    }
  }

  if (!membership || !localTenant || !localUser) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Missing user or tenant context',
    });
  }

  if (localTenant.archivedAt) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'NO_ORGANIZATION' });
  }

  // Inject Resolved UUIDs into ctx
  return next({
    ctx: {
      ...ctx,
      userId: localUser.id,
      tenantId: localTenant.id,
      role: membership.role,
    },
  });
});

// Svix Signature Verification Helper
export function verifySvixSignature({
  payload,
  headers,
  secret,
}: {
  payload: string;
  headers: Record<string, string | undefined>;
  secret: string;
}) {
  const wh = new Webhook(secret);
  return wh.verify(payload, {
    'svix-id': headers['svix-id'] || '',
    'svix-timestamp': headers['svix-timestamp'] || '',
    'svix-signature': headers['svix-signature'] || '',
  });
}
