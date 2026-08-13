import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import CartIcon from '../src/components/CartIcon';
import { useCartStore } from '../src/store/cartStore';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

describe('CartIcon', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useCartStore.setState({ items: [] });
  });

  it('shows the total item count in the badge', () => {
    useCartStore.setState({
      items: [
        { productId: '1', name: 'Product 1', price: '10.00', quantity: 2 },
        { productId: '2', name: 'Product 2', price: '20.00', quantity: 1 },
      ],
    });

    const { getByText } = render(<CartIcon />);

    expect(getByText('3')).toBeTruthy();
  });

  it('shows a badge with 0 when the cart is empty', () => {
    const { getByText } = render(<CartIcon />);

    expect(getByText('0')).toBeTruthy();
  });

  it('navigates to the Cart screen when pressed', () => {
    const { getByLabelText } = render(<CartIcon />);

    fireEvent.press(getByLabelText('Open cart'));

    expect(mockNavigate).toHaveBeenCalledWith('Cart');
  });
});
