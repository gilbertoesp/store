import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/ui/Screen';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import PriceText from '../components/ui/PriceText';
import ProductImage from '../components/ui/ProductImage';
import QuantityStepper from '../components/ui/QuantityStepper';
import { apiClient, Product } from '../api';
import { theme } from '../theme';
import { useCartStore } from '../store/cartStore';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen({ route }: Props) {
  const { productId } = route.params;
  const addItem = useCartStore((state) => state.addItem);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.getProduct(productId);
      setProduct(data);
    } catch (err) {
      setError('Failed to load product');
      console.error('Error loading product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) {
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity,
    });
  };

  if (loading) {
    return (
      <Screen edges={['bottom']}>
        <Skeleton width="100%" height={360} borderRadius={0} />
        <View style={styles.skeletonBody}>
          <Skeleton width={80} height={24} />
          <Skeleton width={240} height={28} />
          <Skeleton width={160} height={24} />
          <Skeleton width="100%" height={16} />
          <Skeleton width="100%" height={16} />
          <Skeleton width={280} height={16} />
        </View>
      </Screen>
    );
  }

  if (error || !product) {
    return (
      <Screen edges={['bottom']}>
        <ErrorState
          title={error ?? 'Product not found'}
          onRetry={error ? () => loadProduct() : undefined}
        />
      </Screen>
    );
  }

  const inStock = product.stock > 0;
  const maxQty = Math.max(1, product.stock);

  return (
    <Screen edges={['bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <ProductImage uri={product.imageUrl} name={product.name} style={styles.hero} />

        <View style={styles.body}>
          <Badge label={product.category} variant="primary" style={styles.categoryBadge} />
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={16} color={theme.colors.textMuted} />
            <Text style={styles.origin}>{product.originCountry}</Text>
          </View>

          <PriceText value={product.price} size="lg" />

          <View style={styles.stockRow}>
            <Badge
              label={inStock ? 'In stock' : 'Out of stock'}
              variant={inStock ? 'success' : 'danger'}
            />
            {inStock ? <Text style={styles.stockCount}>{product.stock} available</Text> : null}
          </View>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <QuantityStepper quantity={quantity} onChange={setQuantity} min={1} max={maxQty} />
        <Button
          title={inStock ? 'Add to Cart' : 'Out of stock'}
          size="lg"
          fullWidth
          disabled={!inStock}
          onPress={handleAddToCart}
          style={styles.addButton}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing.lg,
  },
  hero: {
    width: '100%',
    aspectRatio: 1,
  },
  body: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
  },
  name: {
    ...theme.typography.title,
    color: theme.colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xxs,
  },
  origin: {
    ...theme.typography.bodySmall,
    color: theme.colors.textMuted,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  stockCount: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
  sectionTitle: {
    ...theme.typography.subheading,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.xs,
  },
  description: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  addButton: {
    flex: 1,
  },
  skeletonBody: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
});
