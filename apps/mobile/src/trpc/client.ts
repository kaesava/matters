import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@matters/api/src/router';

// Typed tRPC client hooks for React Native Expo application
export const trpc = createTRPCReact<AppRouter>({});
