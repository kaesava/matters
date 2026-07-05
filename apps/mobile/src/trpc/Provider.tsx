import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './client';
import { useAuth } from '@clerk/clerk-expo';
import Constants from 'expo-constants';
import { logger } from '@matters/core';

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();
  const [queryClient] = useState(() => new QueryClient());

  const [trpcClient] = useState(() => {
    // Dynamic local network IP resolving for physical device same-network debugging
    const debuggerHost = Constants.expoConfig?.hostUri;
    const localIp = debuggerHost?.split(':')[0];

    const rawUrl =
      process.env.EXPO_PUBLIC_API_URL ||
      (localIp ? `http://${localIp}:3001/trpc` : 'http://localhost:3001/trpc');

    const apiUrl = rawUrl.endsWith('/trpc') ? rawUrl : `${rawUrl.replace(/\/$/, '')}/trpc`;

    logger.info(`[TRPC] Mobile client configured to use API URL: ${apiUrl}`);

    return trpc.createClient({
      links: [
        httpBatchLink({
          url: apiUrl,
          async headers() {
            // Attach Clerk session token
            const token = await getToken();
            return {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            };
          },
        }),
      ],
    });
  });

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}
