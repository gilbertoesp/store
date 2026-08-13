import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Product } from '../api';
import { theme } from '../theme';
import ProductImage from './ui/ProductImage';
import PriceText from './ui/PriceText';
import Badge from './ui/Badge';

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  style?: ViewStyle;
}

export default function ProductCard({ product, onPress, style }: ProductCardProps) {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
    >
      <ProductImage
        uri={product.imageUrl}
        name={product.name}
        style={styles.image}
      />
      <View style={styles.body}>
        <Badge label={product.category} variant="primary" />
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <PriceText value={product.price} size="md" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  body: {
    padding: theme.spacing.sm,
    gap: theme.spacing.xxs,
  },
  name: {
    ...theme.typography.bodySmall,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
});
