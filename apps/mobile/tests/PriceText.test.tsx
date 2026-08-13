import React from 'react';
import { render } from '@testing-library/react-native';
import PriceText from '../src/components/ui/PriceText';

describe('PriceText', () => {
  it('formats a price string', () => {
    const { getByText } = render(<PriceText value="89.99" />);

    expect(getByText('$89.99')).toBeTruthy();
  });

  it('formats a number price', () => {
    const { getByText } = render(<PriceText value={10} />);

    expect(getByText('$10.00')).toBeTruthy();
  });
});
