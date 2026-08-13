import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { theme } from '../../theme';

interface SkeletonProps {
  width: number | '100%';
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export default function Skeleton({
  width,
  height,
  borderRadius = theme.radii.sm,
  style,
}: SkeletonProps) {
  const baseStyle = {
    width,
    height,
    borderRadius,
    backgroundColor: theme.colors.border,
  } as const;

  return (
    <View
      testID="skeleton"
      style={style ? [baseStyle, style] : baseStyle}
    />
  );
}
