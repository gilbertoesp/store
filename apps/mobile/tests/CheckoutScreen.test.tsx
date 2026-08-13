import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import CheckoutScreen from '../src/screens/CheckoutScreen';
import { useCartStore } from '../src/store/cartStore';
import { apiClient } from '../src/api';

jest.mock('../src/api', () => ({
  apiClient: {
    createOrder: jest.fn(),
  },
}));

const mockItems = [
  { productId: '1', name: 'Product 1', price: '10.00', quantity: 2 },
  { productId: '2', name: 'Product 2', price: '20.00', quantity: 1 },
];

const mockOrder = {
  id: 'order-1',
  customerName: 'John Doe',
  customerPhone: '+1234567890',
  status: 'pending',
  total: '40.00',
  createdAt: '2024-01-01T00:00:00Z',
  items: [],
};

const mockReplace = jest.fn();

const route = {
  key: 'Checkout-1',
  name: 'Checkout',
  params: undefined,
} as never;

const navigation = {
  replace: mockReplace,
  goBack: jest.fn(),
} as never;

describe('CheckoutScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useCartStore.setState({ items: [] });
  });

  it('shows an empty message and does not submit when the cart is empty', () => {
    const { getByText, queryByText } = render(
      <CheckoutScreen route={route} navigation={navigation} />
    );

    expect(getByText('Your cart is empty')).toBeTruthy();
    expect(queryByText('Confirm order')).toBeNull();
  });

  it('shows validation errors and does not submit when fields are empty', () => {
    useCartStore.setState({ items: mockItems });

    const { getByText } = render(<CheckoutScreen route={route} navigation={navigation} />);

    fireEvent.press(getByText('Confirm order'));

    expect(getByText('Name is required')).toBeTruthy();
    expect(getByText('Phone is required')).toBeTruthy();
    expect(apiClient.createOrder).not.toHaveBeenCalled();
  });

  it('submits the order with the cart items and navigates to confirmation, clearing the cart', async () => {
    useCartStore.setState({ items: mockItems });
    (apiClient.createOrder as jest.Mock).mockResolvedValue(mockOrder);

    const { getByText, getByPlaceholderText } = render(
      <CheckoutScreen route={route} navigation={navigation} />
    );

    fireEvent.changeText(getByPlaceholderText('Full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Phone number'), '+1234567890');
    fireEvent.press(getByText('Confirm order'));

    await waitFor(() => {
      expect(apiClient.createOrder).toHaveBeenCalledWith({
        customerName: 'John Doe',
        customerPhone: '+1234567890',
        items: [
          { productId: '1', quantity: 2 },
          { productId: '2', quantity: 1 },
        ],
      });
    });

    expect(mockReplace).toHaveBeenCalledWith('OrderConfirmation', {
      orderId: 'order-1',
      total: 40,
    });
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('shows an error message when the order request fails', async () => {
    useCartStore.setState({ items: mockItems });
    (apiClient.createOrder as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { getByText, getByPlaceholderText } = render(
      <CheckoutScreen route={route} navigation={navigation} />
    );

    fireEvent.changeText(getByPlaceholderText('Full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Phone number'), '+1234567890');
    fireEvent.press(getByText('Confirm order'));

    await waitFor(() => {
      expect(getByText('Failed to place order. Please try again.')).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();
  });
});
