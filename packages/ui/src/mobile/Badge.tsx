import React from 'react';
import { View, Text, StyleSheet, ViewProps, StyleProp, TextStyle } from 'react-native';
import tokens from '@matters/design-tokens';

export interface BadgeProps extends ViewProps {
  variant?: 'primary' | 'success' | 'danger' | 'warning';
  textStyle?: StyleProp<TextStyle>;
  children: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'primary',
  children,
  style,
  textStyle,
  ...props
}) => {
  const badgeStyle =
    {
      success: styles.successBadge,
      danger: styles.dangerBadge,
      warning: styles.warningBadge,
      primary: styles.primaryBadge,
    }[variant] || styles.primaryBadge;

  const badgeText =
    {
      success: styles.successText,
      danger: styles.dangerText,
      warning: styles.warningText,
      primary: styles.primaryText,
    }[variant] || styles.primaryText;

  return (
    <View style={[styles.badge, badgeStyle, style]} {...props}>
      <Text style={[styles.badgeText, badgeText, textStyle]}>{children}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 100,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  primaryBadge: {
    backgroundColor: tokens.colors.primary.light,
    borderColor: tokens.colors.border.DEFAULT,
  },
  primaryText: {
    color: tokens.colors.primary.DEFAULT,
  },
  successBadge: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  successText: {
    color: '#047857',
  },
  dangerBadge: {
    backgroundColor: '#fef2f2',
    borderColor: '#fca5a5',
  },
  dangerText: {
    color: '#b91c1c',
  },
  warningBadge: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  warningText: {
    color: '#b45309',
  },
});
export default Badge;
