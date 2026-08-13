import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Screen from '../components/ui/Screen';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import PriceText from '../components/ui/PriceText';
import QuantityStepper from '../components/ui/QuantityStepper';
import ProductImage from '../components/ui/ProductImage';
import { useCartStore, CartItem } from '../store/cartStore';
import { theme } from '../theme';
import { formatPrice, parsePrice } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

export default function CartScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const getTotal = useCartStore((state) => state.getTotal);

  if (items.length === 0) {
    return (
      <Screen edges={['top']}>
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          subtitle="Browse the catalog and add something you love."
          actionLabel="Continue shopping"
          onAction={() => navigation.navigate('Catalog')}
        />
      </Screen>
    );
  }

  const subtotal = getTotal();

  return (
    <Screen edges={['top', 'bottom']} style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.productId}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <CartRow item={item} onRemove={removeItem} onQuantityChange={updateQuantity} />
        )}
      />
      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <PriceText value={subtotal} size="md" color={theme.colors.textPrimary} />
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={styles.shippingValue}>Free</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <PriceText value={subtotal} size="lg" />
        </View>
        <Button
          title="Checkout"
          size="lg"
          fullWidth
          onPress={() => navigation.navigate('Checkout')}
        />
      </View>
    </Screen>
  );
}

interface CartRowProps {
  item: CartItem;
  onRemove: (productId: string) => void;
  onQuantityChange: (productId: string, quantity: number) => void;
}

function CartRow({ item, onRemove, onQuantityChange }: CartRowProps) {
  const subtotal = parsePrice(item.price) * item.quantity;

  return (
    <View style={styles.row}>
      <ProductImage uri={item.imageUrl ?? ''} name={item.name} style={styles.thumbnail} />
      <View style={styles.rowBody}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.name}
        </Text>
        <PriceText value={item.price} size="md" />
        <View style={styles.rowControls}>
          <QuantityStepper
            quantity={item.quantity}
            onChange={(q) => onQuantityChange(item.productId, q)}
            min={0}
          />
          <Text style={styles.itemSubtotal}>{formatPrice(subtotal)}</Text>
        </View>
      </View>
      <View style={styles.removeWrap}>
        <Button title="Remove" variant="ghost" size="md" onPress={() => onRemove(item.productId)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContent: {
    padding: theme.spacing.md,
    flexGrow: 1,
  },
  separator: {
    height: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.sm,
    gap: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: theme.radii.md,
  },
  rowBody: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  itemName: {
    ...theme.typography.bodySmall,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  rowControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing.xs,
  },
  itemSubtotal: {
    ...theme.typography.bodySmall,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  removeWrap: {
    alignSelf: 'flex-start',
  },
  footer: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  shippingValue: {
    ...theme.typography.body,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  totalLabel: {
    ...theme.typography.subheading,
    color: theme.colors.textPrimary,
  },
});
