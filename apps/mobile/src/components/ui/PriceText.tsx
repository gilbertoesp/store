import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { theme } from '../../theme';
import { formatPrice } from '../../utils/format';

interface PriceTextProps {
  value: string | number;
  size?: 'md' | 'lg';
  color?: string;
}

export default function PriceText({
  value,
  size = 'lg',
  color = theme.colors.primary,
}: PriceTextProps) {
  return (
    <Text style={[styles.text, size === 'lg' ? theme.typography.priceLarge : theme.typography.price, { color }]}>
      {formatPrice(value)}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {},
});
