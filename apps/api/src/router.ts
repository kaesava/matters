import { router, publicProcedure, tenantProcedure } from '@matters/core';

export const appRouter = router({
  health: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date() };
  }),
  protectedPing: tenantProcedure.query(({ ctx }) => {
    return { message: 'pong', tenantId: ctx.tenantId };
  }),
});

export type AppRouter = typeof appRouter;
