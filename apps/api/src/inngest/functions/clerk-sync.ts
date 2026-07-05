/**
 * @fileoverview Inngest workflows to synchronize Clerk state (Auth & Organizations) into matters DB.
 */
import { inngest } from '../client';
import { db, users, tenants, tenantMemberships } from '@matters/db';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';

// Validation schemas for runtime type safety
const clerkUserSchema = z.object({
  id: z.string(),
  email_addresses: z.array(z.object({ id: z.string(), email_address: z.string().email() })).min(1),
  primary_email_address_id: z.string(),
});

const clerkOrganizationSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const clerkMembershipSchema = z.object({
  organization: z.object({ id: z.string() }),
  public_user_data: z.object({ user_id: z.string() }),
  role: z.string(),
});

/**
 * Sync User Creation
 */
export const syncUserCreated = inngest.createFunction(
  { id: 'sync-clerk-user-created', retries: 3 },
  { event: 'clerk/user.created' },
  async ({ event, step }) => {
    const validatedData = clerkUserSchema.parse(event.data);
    const { id, email_addresses, primary_email_address_id } = validatedData;

    const email = email_addresses?.find(
      (e: { id: string; email_address: string }) => e.id === primary_email_address_id
    )?.email_address;

    if (!email) throw new Error(`Missing primary email for user ${id}`);

    await step.run('upsert-user', async () => {
      await db
        .insert(users)
        .values({
          clerkId: id,
          email,
          createdBy: 'CLERK_SYNC',
          updatedBy: 'CLERK_SYNC',
        })
        .onConflictDoUpdate({
          target: users.clerkId,
          set: {
            email,
            updatedBy: 'CLERK_SYNC',
            updatedAt: new Date(),
          },
        });
    });

    return { clerkId: id, synced: true };
  }
);

/**
 * Sync Organization Creation (Tenant Setup)
 */
export const syncOrganizationCreated = inngest.createFunction(
  { id: 'sync-clerk-organization-created', retries: 3 },
  { event: 'clerk/organization.created' },
  async ({ event, step }) => {
    const validatedData = clerkOrganizationSchema.parse(event.data);
    const { id, name } = validatedData;

    await step.run('upsert-tenant', async () => {
      await db
        .insert(tenants)
        .values({
          clerkOrgId: id,
          name,
          createdBy: 'CLERK_SYNC',
          updatedBy: 'CLERK_SYNC',
        })
        .onConflictDoUpdate({
          target: tenants.clerkOrgId,
          set: {
            name,
            updatedBy: 'CLERK_SYNC',
            updatedAt: new Date(),
          },
        });
    });

    return { clerkOrgId: id, synced: true };
  }
);

/**
 * Sync Organization Membership
 */
export const syncOrganizationMembershipCreated = inngest.createFunction(
  { id: 'sync-clerk-membership-created', retries: 3 },
  { event: 'clerk/organizationMembership.created' },
  async ({ event, step }) => {
    const validatedData = clerkMembershipSchema.parse(event.data);
    const { organization, public_user_data, role } = validatedData;
    const clerkOrgId = organization.id;
    const clerkUserId = public_user_data.user_id;

    const resultRole = await step.run('upsert-membership', async () => {
      // Find internal tenant UUID
      const localTenant = await db.query.tenants.findFirst({
        where: eq(tenants.clerkOrgId, clerkOrgId),
      });
      if (!localTenant)
        throw new Error(`Tenant for Clerk Org ${clerkOrgId} not found locally yet.`);

      // Find internal user UUID
      const localUser = await db.query.users.findFirst({
        where: eq(users.clerkId, clerkUserId),
      });
      if (!localUser) throw new Error(`User for Clerk User ${clerkUserId} not found locally yet.`);

      // Check if there are any existing memberships for this tenant
      const existingMemberships = await db
        .select()
        .from(tenantMemberships)
        .where(eq(tenantMemberships.tenantId, localTenant.id));

      const rawRole = role.replace('org:', '').toUpperCase();
      let mappedRole = rawRole === 'MEMBER' ? 'USER' : rawRole;
      if (existingMemberships.length === 0 && (mappedRole === 'ADMIN' || mappedRole === 'OWNER')) {
        mappedRole = 'OWNER';
      }

      await db
        .insert(tenantMemberships)
        .values({
          tenantId: localTenant.id,
          userId: localUser.id,
          role: mappedRole,
          createdBy: 'CLERK_SYNC',
          updatedBy: 'CLERK_SYNC',
        })
        .onConflictDoUpdate({
          target: [tenantMemberships.tenantId, tenantMemberships.userId],
          set: {
            role: mappedRole,
            updatedBy: 'CLERK_SYNC',
            updatedAt: new Date(),
          },
        });

      return mappedRole;
    });

    return { clerkOrgId, clerkUserId, role: resultRole, synced: true };
  }
);

/**
 * Sync Organization Deletion
 */
export const syncOrganizationDeleted = inngest.createFunction(
  { id: 'sync-clerk-organization-deleted', retries: 3 },
  { event: 'clerk/organization.deleted' },
  async ({ event, step }) => {
    const validatedData = clerkOrganizationSchema.parse(event.data);
    const clerkOrgId = validatedData.id;

    await step.run('soft-delete-tenant', async () => {
      await db
        .update(tenants)
        .set({
          archivedAt: new Date(),
          archivedBy: 'CLERK_SYNC',
          updatedBy: 'CLERK_SYNC',
          updatedAt: new Date(),
        })
        .where(eq(tenants.clerkOrgId, clerkOrgId));
    });

    return { clerkOrgId, deleted: true };
  }
);

/**
 * Sync Organization Membership Deletion
 */
export const syncOrganizationMembershipDeleted = inngest.createFunction(
  { id: 'sync-clerk-membership-deleted', retries: 3 },
  { event: 'clerk/organizationMembership.deleted' },
  async ({ event, step }) => {
    const validatedData = clerkMembershipSchema.parse(event.data);
    const clerkOrgId = validatedData.organization.id;
    const clerkUserId = validatedData.public_user_data.user_id;

    await step.run('delete-membership', async () => {
      // Find internal tenant UUID
      const localTenant = await db.query.tenants.findFirst({
        where: eq(tenants.clerkOrgId, clerkOrgId),
      });
      // Find internal user UUID
      const localUser = await db.query.users.findFirst({
        where: eq(users.clerkId, clerkUserId),
      });

      if (localTenant && localUser) {
        await db
          .delete(tenantMemberships)
          .where(
            and(
              eq(tenantMemberships.tenantId, localTenant.id),
              eq(tenantMemberships.userId, localUser.id)
            )
          );
      }
    });

    return { clerkOrgId, clerkUserId, deleted: true };
  }
);
