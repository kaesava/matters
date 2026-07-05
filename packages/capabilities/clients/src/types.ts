import { z } from 'zod';
export const createClientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});
export const updateClientSchema = z.object({
  id: z.string().uuid('Invalid client ID format'),
  name: z.string().min(1, 'Name is required'),
});
export const deleteClientSchema = z.object({
  id: z.string().uuid('Invalid client ID format'),
});
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
export type DeleteClientInput = z.infer<typeof deleteClientSchema>;
