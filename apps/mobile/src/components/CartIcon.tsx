import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCartStore } from '../store/cartStore';
import { theme } from '../theme';
import type { RootStackParamList } from '../navigation/types';

export default function CartIcon() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const count = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => navigation.navigate('Cart')}
      accessibilityRole="button"
      accessibilityLabel="Open cart"
    >
      <Ionicons name="cart-outline" size={24} color={theme.colors.primary} />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: theme.colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
});
