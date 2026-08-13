import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import OrderConfirmationScreen from '../src/screens/OrderConfirmationScreen';

const mockPopToTop = jest.fn();

const route = {
  key: 'OrderConfirmation-1',
  name: 'OrderConfirmation',
  params: { orderId: 'order-1', total: 40 },
} as never;

const navigation = {
  popToTop: mockPopToTop,
} as never;

describe('OrderConfirmationScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the order confirmation with id and total', () => {
    const { getByText } = render(
      <OrderConfirmationScreen route={route} navigation={navigation} />
    );

    expect(getByText('Order Confirmed')).toBeTruthy();
    expect(getByText('Order ID')).toBeTruthy();
    expect(getByText('order-1')).toBeTruthy();
    expect(getByText('Total')).toBeTruthy();
    expect(getByText('$40.00')).toBeTruthy();
  });

  it('navigates back to the catalog when Back to Catalog is pressed', () => {
    const { getByText } = render(
      <OrderConfirmationScreen route={route} navigation={navigation} />
    );

    fireEvent.press(getByText('Back to Catalog'));

    expect(mockPopToTop).toHaveBeenCalledTimes(1);
  });
});
