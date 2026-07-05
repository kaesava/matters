'use client';

import React from 'react';
import { trpc } from '../../../trpc/client';
import { ClientsServiceProvider, ClientsService } from '@matters/cap-clients/web';
import { ClientList } from '@matters/cap-clients/web';

export default function ClientsPage() {
  const utils = trpc.useUtils();

  const clientsService: ClientsService = {
    useListQuery: () => {
      const q = trpc.clients.listClients.useQuery(undefined);
      return {
        data: q.data,
        isLoading: q.isLoading || q.isFetching,
        refetch: () => {
          utils.clients.listClients.invalidate();
        },
      };
    },
  };

  return (
    <ClientsServiceProvider service={clientsService}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ClientList />
      </div>
    </ClientsServiceProvider>
  );
}
