import React from 'react';
import { render } from '@testing-library/react-native';
import Badge from '../src/components/ui/Badge';

describe('Badge', () => {
  it('renders the label', () => {
    const { getByText } = render(<Badge label="Electronics" />);

    expect(getByText('Electronics')).toBeTruthy();
  });

  it('renders success and danger variants', () => {
    const { getByText } = render(<Badge label="In stock" variant="success" />);
    expect(getByText('In stock')).toBeTruthy();
  });

  it('renders a danger variant', () => {
    const { getByText } = render(<Badge label="Out of stock" variant="danger" />);
    expect(getByText('Out of stock')).toBeTruthy();
  });
});
