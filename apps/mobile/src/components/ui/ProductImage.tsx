import React, { useState } from 'react';
import { Image, ImageStyle, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { theme } from '../../theme';

interface ProductImageProps {
  uri: string;
  name: string;
  style?: ImageStyle;
  testID?: string;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

export default function ProductImage({ uri, name, style, testID }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <View style={[styles.fallback, style]} testID={testID}>
        <Text style={styles.initials}>{initialsOf(name)}</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.image, style]}
      resizeMode="cover"
      onError={() => setFailed(true)}
      testID={testID ?? 'product-image'}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: theme.colors.border,
  },
  fallback: {
    backgroundColor: theme.colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
