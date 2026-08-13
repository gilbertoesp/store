import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import CatalogScreen from '../src/screens/CatalogScreen';
import { apiClient, Product } from '../src/api';

jest.mock('../src/api', () => ({
  apiClient: {
    getProducts: jest.fn(),
  },
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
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
  {
    id: '2',
    name: 'Product 2',
    description: 'Description 2',
    originCountry: 'Japan',
    category: 'Clothing',
    price: '20.00',
    stock: 10,
    imageUrl: 'http://example.com/image2.jpg',
    createdAt: '2024-01-02T00:00:00Z',
  },
];

describe('CatalogScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all products returned by the API', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue(mockProducts);

    const { getByText } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Product 1')).toBeTruthy();
      expect(getByText('Product 2')).toBeTruthy();
    });

    expect(apiClient.getProducts).toHaveBeenCalledTimes(1);
  });

  it('renders an empty list when the API returns no products', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue([]);

    const { queryByText } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(queryByText('Product 1')).toBeNull();
    });

    expect(apiClient.getProducts).toHaveBeenCalledTimes(1);
  });

  it('shows an error message when the API request fails', async () => {
    (apiClient.getProducts as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { getByText } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Failed to load products')).toBeTruthy();
    });
  });
});
