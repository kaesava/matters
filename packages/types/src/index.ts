import { z } from 'zod';

export const PaginatedQuerySchema = z.object({
  limit: z.number().min(1).max(100).default(50),
  cursor: z.string().optional(),
});

export type PaginatedQuery = z.infer<typeof PaginatedQuerySchema>;

export type TenantScoped<T> = T & { tenantId: string };
