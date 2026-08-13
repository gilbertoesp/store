import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/ui/Screen';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import PriceText from '../components/ui/PriceText';
import { apiClient } from '../api';
import { theme } from '../theme';
import { formatPrice, parsePrice } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';
import { useCartStore } from '../store/cartStore';
import { validateCheckout, CheckoutForm, CheckoutErrors } from '../utils/checkout';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export default function CheckoutScreen({ navigation }: Props) {
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const clearCart = useCartStore((state) => state.clearCart);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <Screen edges={['top']}>
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          subtitle="Add items to your cart before checking out."
          actionLabel="Back to Cart"
          onAction={() => navigation.goBack()}
        />
      </Screen>
    );
  }

  const total = getTotal();

  const handleSubmit = async () => {
    const form: CheckoutForm = { customerName, customerPhone };
    const validationErrors = validateCheckout(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setSubmitError(null);

    try {
      const order = await apiClient.createOrder({
        customerName,
        customerPhone,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      clearCart();
      navigation.replace('OrderConfirmation', {
        orderId: order.id,
        total: parseFloat(order.total),
      });
    } catch (err) {
      console.error('Error creating order:', err);
      setSubmitError('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order summary</Text>
          {items.map((item) => (
            <View key={item.productId} style={styles.summaryLine}>
              <Text style={styles.summaryName} numberOfLines={1}>
                {item.quantity} × {item.name}
              </Text>
              <Text style={styles.summaryValue}>
                {formatPrice(parsePrice(item.price) * item.quantity)}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.shippingValue}>Free</Text>
          </View>
          <View style={styles.summaryLine}>
            <Text style={styles.totalLabel}>Total</Text>
            <PriceText value={total} size="lg" />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contact details</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={[styles.input, errors.customerName && styles.inputError]}
            placeholder="Full name"
            value={customerName}
            onChangeText={setCustomerName}
            autoCapitalize="words"
            accessibilityLabel="Full name"
          />
          {errors.customerName ? (
            <Text style={styles.errorText}>{errors.customerName}</Text>
          ) : null}

          <Text style={styles.label}>Phone</Text>
          <TextInput
            style={[styles.input, errors.customerPhone && styles.inputError]}
            placeholder="Phone number"
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
            accessibilityLabel="Phone number"
          />
          {errors.customerPhone ? (
            <Text style={styles.errorText}>{errors.customerPhone}</Text>
          ) : null}
        </View>

        {submitError ? <Text style={styles.submitErrorText}>{submitError}</Text> : null}

        <Button
          title="Confirm order"
          size="lg"
          fullWidth
          loading={submitting}
          onPress={handleSubmit}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
    ...theme.shadows.sm,
  },
  cardTitle: {
    ...theme.typography.subheading,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  summaryName: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    flex: 1,
  },
  summaryValue: {
    ...theme.typography.bodySmall,
    fontWeight: '600',
    color: theme.colors.textPrimary,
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
  totalLabel: {
    ...theme.typography.subheading,
    color: theme.colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.xs,
  },
  label: {
    ...theme.typography.bodySmall,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    padding: theme.spacing.sm,
    color: theme.colors.textPrimary,
    ...theme.typography.body,
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.background,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  errorText: {
    ...theme.typography.caption,
    color: theme.colors.danger,
    marginTop: -theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  submitErrorText: {
    ...theme.typography.bodySmall,
    color: theme.colors.danger,
    textAlign: 'center',
  },
});
