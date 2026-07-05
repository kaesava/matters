import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import tokens from '@matters/design-tokens';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export const Input = React.forwardRef<TextInput, InputProps>(
  ({ label, error, containerStyle, labelStyle, style, ...props }, ref) => {
    return (
      <View style={[styles.container, containerStyle]}>
        {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
        <TextInput
          ref={ref}
          style={[styles.input, error ? styles.inputError : null, style]}
          placeholderTextColor={tokens.colors.text.mist}
          {...props}
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.text.main,
    marginBottom: 8,
  },
  input: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border.DEFAULT,
    borderRadius: parseInt(tokens.radii.button),
    padding: 16,
    fontSize: 16,
    color: tokens.colors.text.main,
    marginBottom: 16,
  },
  inputError: {
    borderColor: tokens.colors.state.danger,
  },
  errorText: {
    marginTop: -12,
    marginBottom: 16,
    fontSize: 12,
    color: tokens.colors.state.danger,
    fontWeight: '600',
  },
});
export default Input;
