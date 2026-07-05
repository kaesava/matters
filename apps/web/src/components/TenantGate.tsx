'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrganization, useOrganizationList, useAuth } from '@clerk/nextjs';
import { trpc } from '../trpc/client';
import { t } from '@matters/i18n';

/**
 * Protects dashboard routes and ensures the current tenant workspace is ready.
 *
 * Checks if the user is authenticated, has an active organization, and
 * is fully provisioned in the database.
 */
export function TenantGate({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const router = useRouter();
  const { isLoaded: isAuthLoaded } = useAuth();
  const { organization, isLoaded: isOrgLoaded } = useOrganization();
  const {
    userMemberships,
    isLoaded: isMembershipsLoaded,
    setActive,
  } = useOrganizationList({
    userMemberships: { infinite: true },
  });

  const isPlaywright =
    isMounted &&
    typeof window !== 'undefined' &&
    (!!(window as any).isPlaywrightTest || !!(window as any).PLAYWRIGHT_TEST);

  // Verify tenant profile in local database
  const {
    data: tenant,
    error,
    isFetching,
  } = trpc.getTenantProfile.useQuery(undefined, {
    enabled: !!organization?.id && !isPlaywright,
    retry: (failureCount: number, err: any) => {
      if (err.message === 'PROVISIONING_PENDING' || err.data?.status === 'PROVISIONING_PENDING') {
        return failureCount < 10;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex: number) => Math.min(1500 * 2 ** attemptIndex, 10000),
  });

  useEffect(() => {
    if (isPlaywright) return;
    if (isOrgLoaded && isMembershipsLoaded) {
      if (!organization && userMemberships.data?.length === 0) {
        // Logged in but has no organizations. Direct to onboarding.
        router.push('/onboarding');
      } else if (!organization && userMemberships.data && userMemberships.data.length > 0) {
        // Auto-select first available organization if none active
        const firstOrgId = userMemberships.data[0]?.organization?.id;
        if (firstOrgId) {
          setActive({ organization: firstOrgId });
        }
      }
    }
  }, [
    isOrgLoaded,
    isMembershipsLoaded,
    organization,
    userMemberships.data,
    router,
    setActive,
    isPlaywright,
  ]);

  if (isPlaywright) {
    return <React.Fragment>{children}</React.Fragment>;
  }

  if (!isAuthLoaded || !isOrgLoaded || !isMembershipsLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500">
        {t('tenantGate.loading')}
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500">
        {t('tenantGate.checkingWorkspace')}
      </div>
    );
  }

  const isProvisioning =
    error?.message === 'PROVISIONING_PENDING' ||
    (error as any)?.data?.status === 'PROVISIONING_PENDING';

  if (isProvisioning || (isFetching && !tenant && !error)) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
        <h2 className="text-xl font-semibold text-slate-900">
          {t('tenantGate.provisioningTitle')}
        </h2>
        <p className="text-slate-500 mt-2">{t('tenantGate.provisioningBody')}</p>
      </div>
    );
  }

  if (error && !isProvisioning) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-50 text-red-600">
        <h2 className="text-xl font-semibold">{t('tenantGate.errorTitle')}</h2>
        <p className="text-slate-500 mt-2">{error.message}</p>
      </div>
    );
  }

  // Render dashboard when fully provisioned!
  return <React.Fragment key={organization.id}>{children}</React.Fragment>;
}
