import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ErrorState from '../src/components/ui/ErrorState';

describe('ErrorState', () => {
  it('renders the title and a retry button', () => {
    const onRetry = jest.fn();
    const { getByText } = render(
      <ErrorState title="Failed to load" onRetry={onRetry} />,
    );

    expect(getByText('Failed to load')).toBeTruthy();

    fireEvent.press(getByText('Try again'));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
