'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './client';
import { useAuth } from '@clerk/nextjs';

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();
  const [queryClient] = useState(() => new QueryClient());

  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: (() => {
            const rawUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/trpc';
            return rawUrl;
          })(),
          async headers() {
            if (
              typeof window !== 'undefined' &&
              ((window as any).isPlaywrightTest || (window as any).PLAYWRIGHT_TEST)
            ) {
              return {
                'x-playwright-test': 'true',
                'x-playwright-user-id':
                  (window as any).playwrightUserId || 'user_playwright_default',
                'x-playwright-tenant-id':
                  (window as any).playwrightTenantId || 'tenant_playwright_default',
                'x-client-type': 'web',
              };
            }
            // Attach Clerk session token
            const token = await getToken();
            return {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              'x-client-type': 'web',
            };
          },
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}
