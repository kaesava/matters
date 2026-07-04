import { initTRPC, TRPCError } from '@trpc/server';
import { db } from '@matters/db';

// Logger interface
export const logger = {
  info: (msg: string, meta?: unknown) => console.log(`[INFO] ${msg}`, meta || ''),
  error: (msg: string, meta?: unknown) => console.error(`[ERROR] ${msg}`, meta || ''),
};

// Auth placeholder parsing
// In a real app, this parses Clerk tokens from headers
export const getAuthFromHeaders = (headers: Record<string, string | string[] | undefined>) => {
  // Dummy implementation since real secrets are not available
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

// Enforces tenant isolation
export const tenantProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.userId || !ctx.tenantId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Missing user or tenant context',
    });
  }
  return next({
    ctx: {
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      db: ctx.db,
    },
  });
});
