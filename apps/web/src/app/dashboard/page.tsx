'use client';

import React from 'react';
import Link from 'next/link';
import { TenantGate } from '../../components/TenantGate';
import { trpc } from '../../trpc/client';
import { t } from '@matters/i18n';
import { UserButton, useOrganization, useUser } from '@clerk/nextjs';
import { Shield, Sparkles, Building, CreditCard } from 'lucide-react';

function DashboardContent() {
  const { user } = useUser();
  const { organization } = useOrganization();
  const { data: tenantProfile } = trpc.getTenantProfile.useQuery(undefined);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="font-bold text-xl tracking-tight text-slate-900 uppercase">
              Matters Dashboard
            </span>
            <nav className="hidden md:flex items-center gap-4">
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Home
              </Link>
              <Link
                href="/dashboard/clients"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Clients
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-600 hidden sm:inline">
              {user?.primaryEmailAddress?.emailAddress}
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 rounded-full text-indigo-700 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {t('dashboard.welcome')}
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950">
              {t('dashboard.hello', { name: user?.firstName || 'User' })}
            </h2>
            <p className="text-slate-500">
              {t('dashboard.subtitle', { orgName: organization?.name || 'Workspace' })}
            </p>
          </div>
        </div>

        {/* Tenant Config Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Building className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-950">{t('dashboard.tenantInfo')}</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{t('dashboard.orgId')}:</span>
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-xs select-all">
                  {organization?.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('dashboard.dbTenantId')}:</span>
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-xs select-all">
                  {tenantProfile?.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('dashboard.tenantName')}:</span>
                <span className="font-medium text-slate-800">{tenantProfile?.name}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-950">{t('dashboard.permissions')}</h3>
            </div>
            <div className="space-y-3 text-sm">
              <p className="text-slate-500 leading-relaxed">{t('dashboard.securityNote')}</p>
              <div className="flex items-center gap-2 text-indigo-700 font-medium">
                <CreditCard className="w-4 h-4" />
                <span>{t('dashboard.roleAdmin')}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-6 bg-white text-center text-slate-500 text-xs">
        © Matters - Multi-tenant Scaffolding
      </footer>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <TenantGate>
      <DashboardContent />
    </TenantGate>
  );
}
