import { router, publicProcedure, protectedProcedure, tenantProcedure } from '@matters/core';
import { tenants, tenantMemberships, users } from '@matters/db';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { clientsRouter } from '@matters/cap-clients';

export const appRouter = router({
  clients: clientsRouter,
  health: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date() };
  }),
  protectedPing: tenantProcedure.query(({ ctx }) => {
    return { message: 'pong', tenantId: ctx.tenantId };
  }),
  getUserMobileTenants: protectedProcedure.query(async ({ ctx }) => {
    // Find all tenant IDs associated with the authenticated user clerk ID
    const userTenants = await ctx.db
      .select({
        id: tenants.id,
      })
      .from(tenantMemberships)
      .innerJoin(tenants, eq(tenantMemberships.tenantId, tenants.id))
      .innerJoin(users, eq(tenantMemberships.userId, users.id))
      .where(eq(users.clerkId, ctx.userId ?? ''));

    return userTenants.map((t) => t.id);
  }),
  getTenantProfile: tenantProcedure.query(async ({ ctx }) => {
    // tenantProcedure resolves internal tenant UUID into ctx.tenantId.
    // Query local database for active tenant profile details.
    const tenantProfile = await ctx.db.query.tenants.findFirst({
      where: eq(tenants.id, ctx.tenantId),
    });

    if (!tenantProfile) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Tenant not found',
      });
    }

    return tenantProfile;
  }),
});

export type AppRouter = typeof appRouter;
