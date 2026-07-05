import { useCallback } from 'react';
import { Linking, Alert } from 'react-native';
import { logger } from '@matters/logger';

/**
 * Cross-platform field interaction hooks for Mobile (React Native/Expo).
 * Triggers native dialer, mail app, or maps application.
 */
export function useFieldActions() {
  const dialPhone = useCallback(async (phone: string) => {
    if (!phone) return;
    const url = `tel:${phone.replace(/\s+/g, '')}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Calling is not supported on this device');
      }
    } catch (err) {
      logger.error('Failed to open dialer', err);
    }
  }, []);

  const sendEmail = useCallback(async (email: string) => {
    if (!email) return;
    const url = `mailto:${email}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Mailing is not supported on this device');
      }
    } catch (err) {
      logger.error('Failed to open mail client', err);
    }
  }, []);

  const openMap = useCallback(async (address: string) => {
    if (!address) return;
    // Uses maps.google.com which resolves cleanly on Android and iOS (redirects to Apple/Google maps app)
    const url = `https://maps.google.com/?q=${encodeURIComponent(address)}`;
    try {
      await Linking.openURL(url);
    } catch (err) {
      logger.error('Failed to open maps', err);
    }
  }, []);

  return { dialPhone, sendEmail, openMap };
}
