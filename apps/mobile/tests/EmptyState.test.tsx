import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import EmptyState from '../src/components/ui/EmptyState';

describe('EmptyState', () => {
  it('renders the title and subtitle', () => {
    const { getByText } = render(
      <EmptyState title="Cart is empty" subtitle="Add some products" />,
    );

    expect(getByText('Cart is empty')).toBeTruthy();
    expect(getByText('Add some products')).toBeTruthy();
  });

  it('fires the action when pressed', () => {
    const onAction = jest.fn();
    const { getByText } = render(
      <EmptyState title="Cart is empty" actionLabel="Browse" onAction={onAction} />,
    );

    fireEvent.press(getByText('Browse'));

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
