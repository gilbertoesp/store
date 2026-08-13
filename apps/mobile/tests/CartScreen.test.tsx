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

  it('navigates to checkout when Checkout is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText } = render(<CartScreen />);
    fireEvent.press(getByText('Checkout'));

    expect(mockNavigate).toHaveBeenCalledWith('Checkout');
  });

  it('shows an empty state and links back to the catalog when the cart has no items', () => {
    const { getByText } = render(<CartScreen />);

    expect(getByText('Your cart is empty')).toBeTruthy();

    fireEvent.press(getByText('Continue shopping'));

    expect(mockNavigate).toHaveBeenCalledWith('Catalog');
  });

  it('renders cart items with price and subtotal', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText, getAllByText } = render(<CartScreen />);

    expect(getByText('Product 1')).toBeTruthy();
    expect(getByText('Product 2')).toBeTruthy();
    expect(getAllByText('$10.00')).toHaveLength(1);
    expect(getAllByText('$20.00')).toHaveLength(3);
  });

  it('renders the subtotal, free shipping and total', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText, getAllByText } = render(<CartScreen />);

    expect(getByText('Subtotal')).toBeTruthy();
    expect(getByText('Shipping')).toBeTruthy();
    expect(getByText('Free')).toBeTruthy();
    expect(getByText('Total')).toBeTruthy();
    expect(getAllByText('$40.00')).toHaveLength(2);
  });

  it('increments the quantity when increase is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getAllByLabelText } = render(<CartScreen />);
    fireEvent.press(getAllByLabelText('Increase quantity')[0]);

    const items = useCartStore.getState().items;
    expect(items[0].quantity).toBe(3);
  });

  it('decrements the quantity when decrease is pressed', () => {
    useCartStore.setState({ items: mockItems });

    const { getAllByLabelText } = render(<CartScreen />);
    fireEvent.press(getAllByLabelText('Decrease quantity')[0]);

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
