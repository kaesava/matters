import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// Base columns for all platform tables
const baseColumns = {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  createdBy: text('created_by').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  updatedBy: text('updated_by').notNull(),
  archivedAt: timestamp('archived_at'),
  archivedBy: text('archived_by'),
};

export const tenants = pgTable('tenants', {
  ...baseColumns,
  name: text('name').notNull(),
  clerkOrgId: text('clerk_org_id').unique(),
});

export const applications = pgTable('applications', {
  ...baseColumns,
  tenantId: uuid('tenant_id')
    .references(() => tenants.id)
    .notNull(),
  name: text('name').notNull(),
});

export const users = pgTable('users', {
  ...baseColumns,
  clerkId: text('clerk_id').notNull().unique(),
  email: text('email').notNull(),
});

export const tenantMemberships = pgTable('tenant_memberships', {
  ...baseColumns,
  tenantId: uuid('tenant_id')
    .references(() => tenants.id)
    .notNull(),
  userId: uuid('user_id')
    .references(() => users.id)
    .notNull(),
  role: text('role').notNull(),
});

export const auditEvents = pgTable('audit_events', {
  ...baseColumns,
  tenantId: uuid('tenant_id')
    .references(() => tenants.id)
    .notNull(),
  action: text('action').notNull(),
  actorId: text('actor_id').notNull(),
  metadata: text('metadata'),
});

export const clients = pgTable('clients', {
  ...baseColumns,
  tenantId: uuid('tenant_id')
    .references(() => tenants.id)
    .notNull(),
  name: text('name').notNull(),
});
