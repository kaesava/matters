'use client';

import React from 'react';
import { useClientsService } from '../context';
import { Users, RefreshCw } from 'lucide-react';
import { t } from '@matters/i18n';

export function ClientList() {
  const { useListQuery } = useClientsService();
  const { data: clients, isLoading, refetch } = useListQuery();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {t('clients.title').replace('clients.title', 'Clients')}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {t('clients.subtitle').replace(
              'clients.subtitle',
              'Manage and view all your business clients.'
            )}
          </p>
        </div>
        <button
          onClick={refetch}
          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors"
          title="Refresh list"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="p-6">
        {isLoading && !clients ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse h-14 bg-slate-50 rounded-xl border border-slate-100"
              />
            ))}
          </div>
        ) : !clients || clients.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              {t('clients.noClients').replace('clients.noClients', 'No clients found')}
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              {t('clients.emptyStateMessage').replace(
                'clients.emptyStateMessage',
                'Get started by creating your first client in the system.'
              )}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">
                    {t('clients.colName').replace('clients.colName', 'Name')}
                  </th>
                  <th className="px-6 py-4">
                    {t('clients.colCreated').replace('clients.colCreated', 'Date Created')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {clients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{client.name}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(client.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export * from '../context';
