import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  TouchableOpacityProps,
  StyleProp,
  TextStyle,
} from 'react-native';
import tokens from '@matters/design-tokens';

export interface ButtonProps extends TouchableOpacityProps {
  variant?: 'primary' | 'secondary';
  textStyle?: StyleProp<TextStyle>;
  title: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  title,
  style,
  textStyle,
  disabled,
  ...props
}) => {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      style={[
        styles.button,
        isPrimary ? styles.primaryButton : styles.secondaryButton,
        disabled && styles.disabled,
        style,
      ]}
      disabled={disabled}
      activeOpacity={0.7}
      {...props}
    >
      <Text style={[isPrimary ? styles.primaryText : styles.secondaryText, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: parseInt(tokens.radii.button),
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: tokens.colors.primary.DEFAULT,
  },
  secondaryButton: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border.DEFAULT,
  },
  disabled: {
    opacity: 0.5,
  },
  primaryText: {
    color: tokens.colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryText: {
    color: tokens.colors.text.main,
    fontSize: 16,
    fontWeight: '600',
  },
});
export default Button;
