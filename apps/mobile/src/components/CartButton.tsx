import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCartStore } from '../store/cartStore';
import type { RootStackParamList } from '../navigation/types';

export default function CartButton() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const count = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );

  return (
    <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Cart')}>
      <Text style={styles.text}>Cart ({count})</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    color: '#2ecc71',
    fontSize: 16,
    fontWeight: '600',
  },
});
