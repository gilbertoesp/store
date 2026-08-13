import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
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
    name: 'Headphones',
    description: 'Wireless over-ear',
    originCountry: 'USA',
    category: 'Electronics',
    price: '10.00',
    stock: 5,
    imageUrl: 'http://example.com/image1.jpg',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Cotton Shirt',
    description: 'Soft cotton tee',
    originCountry: 'Japan',
    category: 'Clothing',
    price: '20.00',
    stock: 10,
    imageUrl: 'http://example.com/image2.jpg',
    createdAt: '2024-01-02T00:00:00Z',
  },
  {
    id: '3',
    name: 'Mouse Pad',
    description: 'Gaming mouse pad',
    originCountry: 'China',
    category: 'Electronics',
    price: '5.00',
    stock: 15,
    imageUrl: 'http://example.com/image3.jpg',
    createdAt: '2024-01-03T00:00:00Z',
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
      expect(getByText('Headphones')).toBeTruthy();
      expect(getByText('Cotton Shirt')).toBeTruthy();
      expect(getByText('Mouse Pad')).toBeTruthy();
    });

    expect(apiClient.getProducts).toHaveBeenCalledTimes(1);
  });

  it('filters products by search query', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue(mockProducts);

    const { getByText, getByPlaceholderText, queryByText } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Headphones')).toBeTruthy();
    });

    fireEvent.changeText(getByPlaceholderText('Search products'), 'shirt');

    await waitFor(() => {
      expect(getByText('Cotton Shirt')).toBeTruthy();
      expect(queryByText('Headphones')).toBeNull();
      expect(queryByText('Mouse Pad')).toBeNull();
    });
  });

  it('filters products by category chip', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue(mockProducts);

    const { getByText, queryByText, getByTestId } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Headphones')).toBeTruthy();
    });

    fireEvent.press(getByTestId('chip-Clothing'));

    await waitFor(() => {
      expect(getByText('Cotton Shirt')).toBeTruthy();
      expect(queryByText('Headphones')).toBeNull();
      expect(queryByText('Mouse Pad')).toBeNull();
    });
  });

  it('cycles sort order when the sort button is pressed', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue(mockProducts);

    const { getByText, getByRole } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Featured')).toBeTruthy();
    });

    fireEvent.press(getByText('Featured'));
    expect(getByText('Price ↑')).toBeTruthy();

    fireEvent.press(getByText('Price ↑'));
    expect(getByText('Price ↓')).toBeTruthy();
  });

  it('renders an empty state when the API returns no products', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue([]);

    const { getByText } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('No products found')).toBeTruthy();
    });
  });

  it('shows an error state when the API request fails and retries', async () => {
    (apiClient.getProducts as jest.Mock)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(mockProducts);

    const { getByText, getByRole } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Failed to load products')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: 'Try again' }));

    await waitFor(() => {
      expect(getByText('Headphones')).toBeTruthy();
    });

    expect(apiClient.getProducts).toHaveBeenCalledTimes(2);
  });

  it('reloads products on pull-to-refresh', async () => {
    (apiClient.getProducts as jest.Mock).mockResolvedValue(mockProducts);

    const { getByText, getByTestId } = render(<CatalogScreen />);

    await waitFor(() => {
      expect(getByText('Headphones')).toBeTruthy();
    });

    const list = getByTestId('catalog-list');
    const { refreshControl } = list.props;
    refreshControl.props.onRefresh();

    await waitFor(() => {
      expect(apiClient.getProducts).toHaveBeenCalledTimes(2);
    });
  });
});
