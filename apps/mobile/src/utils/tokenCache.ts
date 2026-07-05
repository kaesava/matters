import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { logger } from '@matters/core';

/**
 * Clerk token cache using Expo SecureStore for iOS/Android Keychain/Keystore.
 * Falls back to default memory storage on Web.
 */
export const tokenCache =
  Platform.OS !== 'web'
    ? {
        async getToken(key: string) {
          try {
            const item = await SecureStore.getItemAsync(key);
            if (item) {
              logger.info(`[Clerk Cache] Token retrieved successfully for key: ${key}`);
            }
            return item;
          } catch (error) {
            logger.error('[Clerk Cache] SecureStore get item error: ', error);
            await SecureStore.deleteItemAsync(key);
            return null;
          }
        },
        async saveToken(key: string, value: string) {
          try {
            return SecureStore.setItemAsync(key, value);
          } catch (err) {
            logger.error('[Clerk Cache] SecureStore set item error: ', err);
            return;
          }
        },
      }
    : undefined;
