import React, { useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import tokens from '@matters/design-tokens';

interface SmartEmailInputProps {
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

function EmailIcon({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <Path d="m22 6-10 7L2 6" />
    </Svg>
  );
}

export function SmartEmailInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
}: SmartEmailInputProps): React.JSX.Element {
  const cleanEmail = useMemo(() => value.trim(), [value]);

  const validation = useMemo(() => {
    if (!cleanEmail) return { isValid: true, message: null };
    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    if (!emailRegex.test(cleanEmail)) {
      return { isValid: false, message: 'Invalid email address format' };
    }
    return { isValid: true, message: null };
  }, [cleanEmail]);

  const handleEmail = () => {
    if (cleanEmail) {
      Linking.openURL(`mailto:${cleanEmail}`);
    }
  };

  const hasValidationError = !validation.isValid;
  const isButtonActive = !!cleanEmail && validation.isValid;

  return (
    <View style={styles.container}>
      <Text style={styles.uiLabel}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          style={[
            styles.uiInput,
            styles.input,
            hasValidationError || error ? styles.inputError : null,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          keyboardType="email-address"
          autoCorrect={false}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[
            styles.actionButton,
            isButtonActive ? styles.actionButtonActive : styles.actionButtonDisabled,
          ]}
          disabled={!isButtonActive}
          onPress={handleEmail}
          activeOpacity={0.7}
        >
          <EmailIcon color={isButtonActive ? colors.surface : colors.textMist} />
        </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    marginBottom: 0,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    height: 54,
  },
  inputError: {
    borderColor: colors.danger,
  },
  actionButton: {
    height: 54,
    width: 54,
    borderTopRightRadius: parseInt(tokens.radii.button, 10) || 8,
    borderBottomRightRadius: parseInt(tokens.radii.button, 10) || 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderLeftWidth: 0,
  },
  actionButtonActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  actionButtonDisabled: {
    backgroundColor: '#f1f5f9',
    borderColor: colors.border,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 4,
    fontFamily: typography.sansMedium,
  },
});
