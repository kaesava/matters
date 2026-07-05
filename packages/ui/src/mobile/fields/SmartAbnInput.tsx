import React, { useMemo } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import tokens from '@matters/design-tokens';
import { t } from '@matters/i18n';

interface SmartAbnInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
}

const colors = {
  brand: tokens.colors.primary.DEFAULT,
  brandHover: tokens.colors.primary.hover,
  brandLight: tokens.colors.primary.light,
  accent: tokens.colors.accent,
  appBg: tokens.colors.background,
  surface: tokens.colors.surface,
  textMain: tokens.colors.text.main,
  textMuted: tokens.colors.text.muted,
  textMist: tokens.colors.text.mist,
  border: tokens.colors.border.DEFAULT,
  borderSoft: tokens.colors.border.soft,
  success: tokens.colors.state.success,
  danger: tokens.colors.state.danger,
};

const typography = {
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
};

export function SmartAbnInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
}: SmartAbnInputProps): React.JSX.Element {
  const cleanAbn = useMemo(() => value.replace(/\s+/g, ''), [value]);

  const validation = useMemo(() => {
    if (!cleanAbn) return { isValid: true, message: null };

    // 1. Must be exactly 11 digits long
    if (!/^\d{11}$/.test(cleanAbn)) {
      return { isValid: false, message: t('mobile.customers.validationAbnLength') };
    }

    // 2. Perform checksum
    const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    let sum = 0;

    for (let i = 0; i < 11; i++) {
      let digit = parseInt(cleanAbn.charAt(i), 10);
      if (i === 0) {
        digit -= 1;
      }
      sum += digit * weights[i];
    }

    if (sum % 89 !== 0) {
      return { isValid: false, message: t('mobile.customers.validationAbnChecksum') };
    }

    return { isValid: true, message: null };
  }, [cleanAbn]);

  const hasValidationError = !validation.isValid;
  const showSuccess = !!cleanAbn && validation.isValid;

  return (
    <View style={styles.container}>
      <Text style={styles.uiLabel}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          style={[
            styles.uiInput,
            styles.input,
            hasValidationError || error ? styles.inputError : null,
            showSuccess ? styles.inputSuccess : null,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || '51 824 753 556'}
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {showSuccess && <Text style={styles.successBadge}>{t('mobile.customers.validAbn')}</Text>}
      </View>

      {hasValidationError && <Text style={styles.errorText}>{validation.message}</Text>}
      {error && !hasValidationError && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  uiLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMain,
    marginBottom: 8,
    fontFamily: typography.sansMedium,
  },
  uiInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: parseInt(tokens.radii.button, 10) || 8,
    padding: 16,
    fontSize: 16,
    color: colors.textMain,
    marginBottom: 16,
    fontFamily: typography.sansRegular,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    marginBottom: 0,
    height: 54,
    paddingRight: 100, // Make room for success badge
  },
  inputError: {
    borderColor: colors.danger,
  },
  inputSuccess: {
    borderColor: colors.success,
  },
  successBadge: {
    position: 'absolute',
    right: 16,
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: typography.sansBold,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 4,
    fontFamily: typography.sansMedium,
  },
});
