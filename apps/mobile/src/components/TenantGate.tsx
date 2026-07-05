import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { t } from '@matters/i18n';
import { useOrganization, useOrganizationList, useAuth } from '@clerk/clerk-expo';
import { trpc } from '../trpc/client';
import { tokens } from '@matters/ui';

export function TenantGate({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { signOut } = useAuth();
  const { organization, isLoaded: isOrgLoaded } = useOrganization();
  const {
    userMemberships,
    isLoaded: isMembershipsLoaded,
    setActive,
  } = useOrganizationList({
    userMemberships: { infinite: true },
  });
  const { data: mobileTenantIds, isLoading: isMobileTenantsLoading } =
    trpc.getUserMobileTenants.useQuery(undefined);

  const mobileMemberships = (userMemberships.data || []).filter((m) =>
    mobileTenantIds?.includes(m.organization.id)
  );

  // Check if organization profile exists and is active in Drizzle DB
  const {
    data: tenant,
    error,
    isFetching,
    refetch,
  } = trpc.getTenantProfile.useQuery(undefined, {
    enabled: !!organization?.id && mobileTenantIds?.includes(organization.id),
    retry: (failureCount: number, err: any) => {
      if (err.message === 'PROVISIONING_PENDING' || err.data?.status === 'PROVISIONING_PENDING') {
        return failureCount < 10;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex: number) => Math.min(1500 * 2 ** attemptIndex, 10000),
  });

  useEffect(() => {
    if (isOrgLoaded && isMembershipsLoaded && mobileTenantIds) {
      if (!organization && mobileMemberships.length > 0) {
        // Auto-select first active organization on first launch
        setActive({ organization: mobileMemberships[0].organization.id });
      }
    }
  }, [
    isOrgLoaded,
    isMembershipsLoaded,
    organization,
    mobileMemberships,
    setActive,
    mobileTenantIds,
  ]);

  if (!isOrgLoaded || !isMembershipsLoaded || isMobileTenantsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={tokens.colors.primary} />
      </View>
    );
  }

  // Handle active organization validation mismatch
  if (organization && mobileTenantIds && !mobileTenantIds.includes(organization.id)) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{t('tenantGate.noWorkspaceTitle')}</Text>
        <Text style={styles.subtitle}>{t('tenantGate.noWorkspaceBody')}</Text>
        <TouchableOpacity
          onPress={() => setActive({ organization: null })}
          style={[styles.button, { backgroundColor: tokens.colors.primary, marginBottom: 12 }]}
        >
          <Text style={[styles.link, { color: '#FFFFFF' }]}>
            {t('tenantGate.selectWorkspaceTitle')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => signOut()} style={styles.signOutButton}>
          <Text style={styles.link}>{t('tenantGate.signOut')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Handle user with no local memberships
  if (!organization && mobileMemberships.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{t('tenantGate.noWorkspaceTitle')}</Text>
        <Text style={styles.subtitle}>{t('tenantGate.noWorkspaceBody')}</Text>
        <TouchableOpacity onPress={() => signOut()} style={styles.signOutButton}>
          <Text style={styles.link}>{t('tenantGate.signOut')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Render workspace selector
  if (!organization) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{t('tenantGate.selectWorkspaceTitle')}</Text>
        <Text style={styles.subtitle}>{t('tenantGate.selectWorkspaceQuestion')}</Text>

        {mobileMemberships.map((membership) => (
          <TouchableOpacity
            key={membership.organization.id}
            style={styles.card}
            onPress={() => setActive({ organization: membership.organization.id })}
          >
            <Text style={styles.cardText}>{membership.organization.name}</Text>
            <Text style={styles.cardRole}>{t('tenantGate.role', { role: membership.role })}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  const isProvisioning =
    error?.message === 'PROVISIONING_PENDING' ||
    (error as any)?.data?.status === 'PROVISIONING_PENDING';

  if (isProvisioning) {
    if (isFetching) {
      return (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={tokens.colors.primary}
            style={{ marginBottom: 20 }}
          />
          <Text style={styles.title}>{t('tenantGate.provisioningTitle')}</Text>
          <Text style={styles.subtitle}>{t('tenantGate.provisioningBody')}</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.center}>
          <Text style={[styles.title, { color: '#D7541C' }]}>
            {t('tenantGate.provisioningTimeoutTitle')}
          </Text>
          <Text style={styles.subtitle}>{t('tenantGate.provisioningTimeoutBody')}</Text>
          <TouchableOpacity
            onPress={() => refetch()}
            style={[styles.button, { backgroundColor: tokens.colors.primary, marginBottom: 12 }]}
          >
            <Text style={[styles.link, { color: '#FFFFFF' }]}>{t('tenantGate.retry')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => signOut()} style={styles.signOutButton}>
            <Text style={styles.link}>{t('tenantGate.signOut')}</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  if (isFetching && !tenant && !error) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={tokens.colors.primary}
          style={{ marginBottom: 20 }}
        />
        <Text style={styles.title}>{t('tenantGate.provisioningTitle')}</Text>
        <Text style={styles.subtitle}>{t('tenantGate.provisioningBody')}</Text>
      </View>
    );
  }

  if (error && !isProvisioning) {
    if (isFetching) {
      return (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={tokens.colors.primary}
            style={{ marginBottom: 20 }}
          />
          <Text style={styles.title}>{t('tenantGate.provisioningTitle')}</Text>
          <Text style={styles.subtitle}>{t('tenantGate.provisioningBody')}</Text>
        </View>
      );
    }
    return (
      <View style={styles.center}>
        <Text style={[styles.title, { color: '#D7541C' }]}>{t('tenantGate.errorTitle')}</Text>
        <Text style={styles.subtitle}>{error.message}</Text>
        <TouchableOpacity
          onPress={() => refetch()}
          style={[styles.button, { backgroundColor: tokens.colors.primary, marginBottom: 12 }]}
        >
          <Text style={[styles.link, { color: '#FFFFFF' }]}>{t('tenantGate.retry')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => signOut()} style={styles.signOutButton}>
          <Text style={styles.link}>{t('tenantGate.signOut')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <React.Fragment>{children}</React.Fragment>;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing.large,
    backgroundColor: tokens.colors.background,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: tokens.spacing.small,
    color: tokens.colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: tokens.spacing.large,
    lineHeight: 22,
  },
  link: {
    color: tokens.colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  signOutButton: {
    marginTop: 12,
    padding: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E1D8',
  },
  cardText: {
    fontSize: 17,
    fontWeight: '600',
    color: tokens.colors.text,
  },
  cardRole: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
});
