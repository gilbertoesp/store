import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import ProductDetailScreen from '../src/screens/ProductDetailScreen';
import { apiClient, Product } from '../src/api';

jest.mock('../src/api', () => ({
  apiClient: {
    getProduct: jest.fn(),
  },
}));

const mockProduct: Product = {
  id: '1',
  name: 'Smart Watch',
  description: 'A premium smartwatch with health monitoring.',
  originCountry: 'South Korea',
  category: 'Electronics',
  price: '299.99',
  stock: 30,
  imageUrl: 'http://example.com/smartwatch.jpg',
  createdAt: '2024-01-01T00:00:00Z',
};

const route = {
  key: 'ProductDetail-1',
  name: 'ProductDetail',
  params: { productId: '1' },
} as never;

const navigation = {} as never;

describe('ProductDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the full product details from the API', async () => {
    (apiClient.getProduct as jest.Mock).mockResolvedValue(mockProduct);

    const { getByText } = render(
      <ProductDetailScreen route={route} navigation={navigation} />
    );

    await waitFor(() => {
      expect(getByText('Smart Watch')).toBeTruthy();
      expect(getByText('$299.99')).toBeTruthy();
      expect(getByText('South Korea')).toBeTruthy();
      expect(getByText('Electronics')).toBeTruthy();
      expect(getByText('A premium smartwatch with health monitoring.')).toBeTruthy();
      expect(getByText('In stock: 30')).toBeTruthy();
    });

    expect(apiClient.getProduct).toHaveBeenCalledWith('1');
  });

  it('shows an error message when the API request fails', async () => {
    (apiClient.getProduct as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { getByText } = render(
      <ProductDetailScreen route={route} navigation={navigation} />
    );

    await waitFor(() => {
      expect(getByText('Failed to load product')).toBeTruthy();
    });
  });
});
