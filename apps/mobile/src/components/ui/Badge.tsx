import React from 'react';
import { StyleSheet, Text, ViewStyle } from 'react-native';
import { theme } from '../../theme';

type BadgeVariant = 'neutral' | 'primary' | 'success' | 'danger' | 'warning';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

const variantStyles: Record<BadgeVariant, { background: string; color: string }> = {
  neutral: { background: '#F3F4F6', color: theme.colors.textSecondary },
  primary: { background: theme.colors.primaryMuted, color: theme.colors.primary },
  success: { background: theme.colors.primaryMuted, color: theme.colors.primary },
  danger: { background: theme.colors.dangerMuted, color: theme.colors.danger },
  warning: { background: '#FEF3C7', color: theme.colors.warning },
};

export default function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const variantStyle = variantStyles[variant];

  return (
    <Text
      style={[
        styles.container,
        { backgroundColor: variantStyle.background, color: variantStyle.color },
        style,
      ]}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 4,
    borderRadius: theme.radii.round,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
});
