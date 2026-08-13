import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import AppNavigator from '../src/navigation/AppNavigator';
import { apiClient, Product } from '../src/api';

jest.mock('../src/api', () => ({
  apiClient: {
    getProducts: jest.fn(),
    getProduct: jest.fn(),
  },
}));

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Product 1',
    description: 'Description 1',
    originCountry: 'USA',
    category: 'Electronics',
    price: '10.00',
    stock: 5,
    imageUrl: 'http://example.com/image1.jpg',
    createdAt: '2024-01-01T00:00:00Z',
  },
];

describe('Navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('navigates to the product detail screen with the correct id when a card is pressed', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue(mockProducts);
    (apiClient.getProduct as jest.Mock).mockResolvedValue(mockProducts[0]);

    const { getByText } = render(<AppNavigator />);

    await waitFor(() => {
      expect(getByText('Product 1')).toBeTruthy();
    });

    fireEvent.press(getByText('Product 1'));

    await waitFor(() => {
      expect(apiClient.getProduct).toHaveBeenCalledWith('1');
      expect(getByText('Description 1')).toBeTruthy();
    });
  });
});
