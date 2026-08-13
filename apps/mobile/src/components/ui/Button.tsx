import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { theme } from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const variantContainer: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: theme.colors.primary },
  secondary: { backgroundColor: theme.colors.primaryMuted },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  ghost: { backgroundColor: 'transparent' },
};

const variantTextColor: Record<ButtonVariant, string> = {
  primary: theme.colors.white,
  secondary: theme.colors.primary,
  outline: theme.colors.primary,
  ghost: theme.colors.primary,
};

const sizeContainer: Record<ButtonSize, ViewStyle> = {
  md: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  lg: {
    paddingVertical: 14,
    paddingHorizontal: theme.spacing.lg,
  },
};

const sizeText: Record<ButtonSize, { fontSize: number; fontWeight: '600' }> = {
  md: { fontSize: 15, fontWeight: '600' },
  lg: { fontSize: 16, fontWeight: '600' },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const textColor = variantTextColor[variant];

  return (
    <TouchableOpacity
      style={[
        styles.container,
        sizeContainer[size],
        variantContainer[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator
          testID="button-loader"
          size="small"
          color={textColor}
          style={styles.loader}
        />
      ) : null}
      <Text style={[sizeText[size], { color: textColor }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radii.md,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.5,
  },
  loader: {
    marginRight: theme.spacing.xs,
  },
});
