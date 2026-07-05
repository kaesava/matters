import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useClientsService, type ClientItem } from '../context';
import { t } from '@matters/i18n';
import tokens from '@matters/design-tokens';

const colors = {
  brand: tokens.colors.primary.DEFAULT,
  appBg: tokens.colors.background,
  surface: tokens.colors.surface,
  textMain: tokens.colors.text.main,
  textMuted: tokens.colors.text.muted,
  border: tokens.colors.border.DEFAULT,
};

export function ClientListMobile() {
  const { useListQuery } = useClientsService();
  const { data: clients, isLoading, refetch } = useListQuery();

  if (isLoading && (!clients || clients.length === 0)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  if (!clients || clients.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.noDataText}>
          {t('clients.noClients').replace('clients.noClients', 'No clients found')}
        </Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={refetch}>
          <Text style={styles.refreshBtnText}>
            {t('clients.refresh').replace('clients.refresh', 'Refresh')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      data={clients}
      keyExtractor={(item: ClientItem) => item.id}
      contentContainerStyle={styles.listContent}
      refreshing={isLoading}
      onRefresh={refetch}
      renderItem={({ item }: { item: ClientItem }) => {
        const initials = item.name
          .split(' ')
          .map((n: string) => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase();

        return (
          <View style={styles.card}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.detailsContainer}>
              <Text style={styles.nameText}>{item.name}</Text>
              <Text style={styles.dateText}>
                {t('clients.created').replace('clients.created', 'Created')}:{' '}
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  noDataText: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  refreshBtn: {
    backgroundColor: colors.brand,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  refreshBtnText: {
    color: colors.surface,
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brand + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: colors.brand,
    fontWeight: '700',
    fontSize: 16,
  },
  detailsContainer: {
    flex: 1,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textMain,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});

export * from '../context';
