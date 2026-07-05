import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@matters/api/src/router';

// Typed tRPC client hooks for Next.js web application
export const trpc = createTRPCReact<AppRouter>({});
