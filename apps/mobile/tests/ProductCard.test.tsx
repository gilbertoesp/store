import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ProductCard from '../src/components/ProductCard';
import { Product } from '../src/api';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'Test description',
  originCountry: 'Test Country',
  category: 'Test Category',
  price: '10.00',
  stock: 10,
  imageUrl: 'http://example.com/image.jpg',
  createdAt: '2024-01-01T00:00:00Z',
};

describe('ProductCard', () => {
  it('renders the product name, price and origin country', () => {
    const { getByText } = render(<ProductCard product={mockProduct} />);

    expect(getByText('Test Product')).toBeTruthy();
    expect(getByText('$10.00')).toBeTruthy();
    expect(getByText('Test Country')).toBeTruthy();
  });

  it('renders different product data', () => {
    const otherProduct: Product = {
      ...mockProduct,
      id: '2',
      name: 'Another Product',
      price: '25.50',
      originCountry: 'Japan',
    };

    const { getByText } = render(<ProductCard product={otherProduct} />);

    expect(getByText('Another Product')).toBeTruthy();
    expect(getByText('$25.50')).toBeTruthy();
    expect(getByText('Japan')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(<ProductCard product={mockProduct} onPress={onPress} />);

    fireEvent.press(getByText('Test Product'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
