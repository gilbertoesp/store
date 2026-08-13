import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import CartButton from '../src/components/CartButton';
import { useCartStore } from '../src/store/cartStore';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

describe('CartButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useCartStore.setState({ items: [] });
  });

  it('shows the total item count from the cart store', () => {
    useCartStore.setState({
      items: [
        { productId: '1', name: 'Product 1', price: '10.00', quantity: 2 },
        { productId: '2', name: 'Product 2', price: '20.00', quantity: 1 },
      ],
    });

    const { getByText } = render(<CartButton />);

    expect(getByText('Cart (3)')).toBeTruthy();
  });

  it('shows an empty count when the cart has no items', () => {
    const { getByText } = render(<CartButton />);

    expect(getByText('Cart (0)')).toBeTruthy();
  });

  it('navigates to the Cart screen when pressed', () => {
    const { getByText } = render(<CartButton />);

    fireEvent.press(getByText('Cart (0)'));

    expect(mockNavigate).toHaveBeenCalledWith('Cart');
  });
});
