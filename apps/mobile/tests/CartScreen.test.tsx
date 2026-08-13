import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import CartScreen from '../src/screens/CartScreen';
import { useCartStore } from '../src/store/cartStore';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

const mockItems = [
  { productId: '1', name: 'Product 1', price: '10.00', quantity: 2 },
  { productId: '2', name: 'Product 2', price: '20.00', quantity: 1 },
];

describe('CartScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useCartStore.setState({ items: [] });
  });

  it('navigates to checkout when Confirm order is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText } = render(<CartScreen />);
    fireEvent.press(getByText('Confirm order'));

    expect(mockNavigate).toHaveBeenCalledWith('Checkout');
  });

  it('shows an empty message when the cart has no items', () => {
    const { getByText } = render(<CartScreen />);

    expect(getByText('Your cart is empty')).toBeTruthy();
  });

  it('renders cart items with quantity and subtotal', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText, getAllByText } = render(<CartScreen />);

    expect(getByText('Product 1')).toBeTruthy();
    expect(getByText('$10.00 each')).toBeTruthy();
    expect(getByText('Product 2')).toBeTruthy();
    expect(getByText('$20.00 each')).toBeTruthy();
    expect(getAllByText('Subtotal: $20.00')).toHaveLength(2);
  });

  it('renders the correct total', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText } = render(<CartScreen />);

    expect(getByText('Total: $40.00')).toBeTruthy();
  });

  it('increments the quantity when + is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getAllByText } = render(<CartScreen />);
    fireEvent.press(getAllByText('+')[0]);

    const items = useCartStore.getState().items;
    expect(items[0].quantity).toBe(3);
  });

  it('decrements the quantity when - is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getAllByText } = render(<CartScreen />);
    fireEvent.press(getAllByText('-')[0]);

    const items = useCartStore.getState().items;
    expect(items[0].quantity).toBe(1);
  });

  it('removes an item when Remove is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getAllByText } = render(<CartScreen />);
    fireEvent.press(getAllByText('Remove')[0]);

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].productId).toBe('2');
  });
});
