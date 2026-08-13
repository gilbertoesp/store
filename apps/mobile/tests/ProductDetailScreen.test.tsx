import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import ProductDetailScreen from '../src/screens/ProductDetailScreen';
import { useCartStore } from '../src/store/cartStore';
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
    useCartStore.setState({ items: [] });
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
      expect(getByText('In stock')).toBeTruthy();
      expect(getByText('30 available')).toBeTruthy();
      expect(getByText('A premium smartwatch with health monitoring.')).toBeTruthy();
    });

    expect(apiClient.getProduct).toHaveBeenCalledWith('1');
  });

  it('shows an error state when the API request fails', async () => {
    (apiClient.getProduct as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { getByText } = render(
      <ProductDetailScreen route={route} navigation={navigation} />
    );

    await waitFor(() => {
      expect(getByText('Failed to load product')).toBeTruthy();
    });
  });

  it('adds the product to the cart with the selected quantity', async () => {
    (apiClient.getProduct as jest.Mock).mockResolvedValue(mockProduct);

    const { getByText, getByLabelText } = render(
      <ProductDetailScreen route={route} navigation={navigation} />
    );

    await waitFor(() => {
      expect(getByText('Smart Watch')).toBeTruthy();
    });

    fireEvent.press(getByLabelText('Increase quantity'));
    fireEvent.press(getByLabelText('Increase quantity'));
    fireEvent.press(getByText('Add to Cart'));

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({
      productId: '1',
      name: 'Smart Watch',
      price: '299.99',
      imageUrl: 'http://example.com/smartwatch.jpg',
      quantity: 3,
    });
  });

  it('disables add to cart and shows out of stock when stock is zero', async () => {
    (apiClient.getProduct as jest.Mock).mockResolvedValue({
      ...mockProduct,
      stock: 0,
    });

    const { queryByText, getByRole } = render(
      <ProductDetailScreen route={route} navigation={navigation} />
    );

    await waitFor(() => {
      expect(getByRole('button', { name: 'Out of stock' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: 'Out of stock' }));

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(0);
    expect(queryByText('Add to Cart')).toBeNull();
  });
});
