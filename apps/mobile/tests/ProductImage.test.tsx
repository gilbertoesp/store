import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ProductImage from '../src/components/ui/ProductImage';

describe('ProductImage', () => {
  it('renders the image for a valid uri', () => {
    const { getByTestId } = render(
      <ProductImage uri="https://example.com/pic.jpg" name="Leather Wallet" />,
    );

    expect(getByTestId('product-image')).toBeTruthy();
  });

  it('shows a fallback with product initials when the image fails to load', () => {
    const { getByTestId, getByText } = render(
      <ProductImage uri="https://example.com/broken.jpg" name="Leather Wallet" />,
    );

    fireEvent(getByTestId('product-image'), 'error');

    expect(getByText('LW')).toBeTruthy();
  });

  it('shows a generic fallback for a single-word product name', () => {
    const { getByTestId, getByText } = render(
      <ProductImage uri="https://example.com/broken.jpg" name="Wallet" />,
    );

    fireEvent(getByTestId('product-image'), 'error');

    expect(getByText('W')).toBeTruthy();
  });
});
