import { router, tenantProcedure } from '@matters/core';
import { clients } from '@matters/db';
import { eq, and, isNull } from 'drizzle-orm';
import { createClientSchema, updateClientSchema, deleteClientSchema } from './types';
import { TRPCError } from '@trpc/server';
export const clientsRouter = router({
  listClients: tenantProcedure.query(async ({ ctx }) => {
    // Enforce tenant isolation and filter out soft-deleted clients
    return await ctx.db
      .select()
      .from(clients)
      .where(and(eq(clients.tenantId, ctx.tenantId), isNull(clients.archivedAt)));
  }),
  createClient: tenantProcedure.input(createClientSchema).mutation(async ({ ctx, input }) => {
    const [newClient] = await ctx.db
      .insert(clients)
      .values({
        tenantId: ctx.tenantId,
        name: input.name,
        createdBy: ctx.userId || 'SYSTEM',
        updatedBy: ctx.userId || 'SYSTEM',
      })
      .returning();
    if (!newClient) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to create client record',
      });
    }
    return newClient;
  }),
  updateClient: tenantProcedure.input(updateClientSchema).mutation(async ({ ctx, input }) => {
    const [updatedClient] = await ctx.db
      .update(clients)
      .set({
        name: input.name,
        updatedBy: ctx.userId || 'SYSTEM',
        updatedAt: new Date(),
      })
      .where(and(eq(clients.id, input.id), eq(clients.tenantId, ctx.tenantId)))
      .returning();
    if (!updatedClient) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Client record not found or unauthorized',
      });
    }
    return updatedClient;
  }),
  deleteClient: tenantProcedure.input(deleteClientSchema).mutation(async ({ ctx, input }) => {
    // Enforce soft deletion as standard behavior
    const [archivedClient] = await ctx.db
      .update(clients)
      .set({
        archivedAt: new Date(),
        archivedBy: ctx.userId || 'SYSTEM',
        updatedBy: ctx.userId || 'SYSTEM',
        updatedAt: new Date(),
      })
      .where(and(eq(clients.id, input.id), eq(clients.tenantId, ctx.tenantId)))
      .returning();
    if (!archivedClient) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Client record not found or unauthorized',
      });
    }
    return archivedClient;
  }),
});
