import React, { createContext, useContext } from 'react';
export interface ClientItem {
  id: string;
  name: string;
  createdAt: Date | string;
}
export interface ClientsService {
  useListQuery: () => {
    data: ClientItem[] | undefined;
    isLoading: boolean;
    refetch: () => void;
  };
}
const ClientsServiceContext = createContext<ClientsService | null>(null);
export function ClientsServiceProvider({
  children,
  service,
}: {
  children: React.ReactNode;
  service: ClientsService;
}) {
  return (
    <ClientsServiceContext.Provider value={service}>{children}</ClientsServiceContext.Provider>
  );
}
export function useClientsService() {
  const context = useContext(ClientsServiceContext);
  if (!context) {
    throw new Error('useClientsService must be used within a ClientsServiceProvider');
  }
  return context;
}
