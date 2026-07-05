import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  useAuth,
  useOrganization,
  useUser,
} from '@clerk/clerk-expo';
import { TRPCProvider } from './src/trpc/Provider';
import { tokenCache } from './src/utils/tokenCache';
import { SignInScreen } from './src/screens/SignInScreen';
import { TenantGate } from './src/components/TenantGate';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { trpc } from './src/trpc/client';
import { tokens } from '@matters/ui';
import { t } from '@matters/i18n';
import { ClientsServiceProvider, ClientListMobile } from '@matters/cap-clients/mobile';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY as string;

export default function App(): React.JSX.Element {
  if (!publishableKey) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>{t('mobile.app.configErrorTitle')}</Text>
        <Text style={styles.errorSubtitle}>{t('mobile.app.configErrorSubtitle')}</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
        <TRPCProvider>
          <SignedIn>
            <TenantGate>
              <AuthenticatedApp />
            </TenantGate>
          </SignedIn>
          <SignedOut>
            <SignInScreen />
          </SignedOut>
          <StatusBar style="auto" />
        </TRPCProvider>
      </ClerkProvider>
    </SafeAreaProvider>
  );
}

function AuthenticatedApp(): React.JSX.Element {
  const { signOut } = useAuth();
  const { user } = useUser();
  const { organization } = useOrganization();
  const { data: tenantProfile, isLoading } = trpc.getTenantProfile.useQuery(undefined);
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients'>('dashboard');

  const clientsService = {
    useListQuery: () => {
      const q = trpc.clients.listClients.useQuery(undefined);
      return {
        data: q.data,
        isLoading: q.isLoading || q.isFetching,
        refetch: () => {
          q.refetch();
        },
      };
    },
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={tokens.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.mainScreen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.contentArea}>
        {activeTab === 'dashboard' ? (
          <View style={styles.dashboardContainer}>
            <Text style={styles.title}>{t('mobile.app.title')}</Text>
            <Text style={styles.subtitle}>
              {t('mobile.app.welcome', { name: user?.firstName || '' })}
            </Text>

            {/* Tenant Card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t('mobile.app.activeTenant')}</Text>

              <Text style={styles.label}>{t('mobile.app.orgId')}</Text>
              <Text style={styles.value}>
                {organization?.name} ({organization?.id})
              </Text>

              <Text style={styles.label}>{t('mobile.app.dbId')}</Text>
              <Text style={styles.value}>{tenantProfile?.id}</Text>
            </View>

            <TouchableOpacity onPress={() => signOut()} style={styles.signOutButton}>
              <Text style={styles.signOutText}>{t('mobile.app.signOut')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ClientsServiceProvider service={clientsService}>
            <View style={styles.clientsHeader}>
              <Text style={styles.clientsTitle}>
                {t('clients.title').replace('clients.title', 'Clients')}
              </Text>
            </View>
            <ClientListMobile />
          </ClientsServiceProvider>
        )}
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('dashboard')}
          style={[styles.tabButton, activeTab === 'dashboard' && styles.tabButtonActive]}
        >
          <Text
            style={[styles.tabButtonText, activeTab === 'dashboard' && styles.tabButtonTextActive]}
          >
            Home
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('clients')}
          style={[styles.tabButton, activeTab === 'clients' && styles.tabButtonActive]}
        >
          <Text
            style={[styles.tabButtonText, activeTab === 'clients' && styles.tabButtonTextActive]}
          >
            Clients
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainScreen: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  contentArea: {
    flex: 1,
  },
  dashboardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.large,
  },
  clientsHeader: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  clientsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: tokens.colors.text,
  },
  tabBar: {
    height: 60,
    borderTopWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    borderTopWidth: 2,
    borderTopColor: tokens.colors.primary,
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  tabButtonTextActive: {
    color: tokens.colors.primary,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.large,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#FFF5F5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.large,
  },
  errorTitle: {
    color: '#D7541C',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorSubtitle: {
    color: '#D7541C',
    fontSize: 16,
    textAlign: 'center',
  },
  title: {
    color: tokens.colors.text,
    fontSize: tokens.spacing.large,
    fontWeight: 'bold',
    marginBottom: tokens.spacing.small,
  },
  subtitle: {
    color: '#666',
    fontSize: tokens.spacing.medium,
    marginBottom: tokens.spacing.large,
    textAlign: 'center',
  },
  card: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    width: '100%',
    marginBottom: tokens.spacing.large,
    borderWidth: 1,
    borderColor: '#E5E1D8',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#94a3b8',
    textTransform: 'uppercase',
    marginTop: 8,
  },
  value: {
    fontSize: 15,
    color: tokens.colors.text,
    marginTop: 2,
    marginBottom: 8,
  },
  signOutButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  signOutText: {
    color: tokens.colors.text,
    fontWeight: '600',
  },
});
