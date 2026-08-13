import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Button from '../src/components/ui/Button';

describe('Button', () => {
  it('renders the title', () => {
    const { getByText } = render(<Button title="Add to Cart" onPress={() => {}} />);

    expect(getByText('Add to Cart')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(<Button title="Press me" onPress={onPress} />);

    fireEvent.press(getByText('Press me'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button title="Press me" onPress={onPress} disabled />,
    );

    fireEvent.press(getByText('Press me'));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows a loading indicator and disables press while loading', () => {
    const onPress = jest.fn();
    const { getByTestId, getByText } = render(
      <Button title="Loading" onPress={onPress} loading />,
    );

    expect(getByTestId('button-loader')).toBeTruthy();
    expect(getByText('Loading')).toBeTruthy();

    fireEvent.press(getByText('Loading'));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders in outline variant without crashing', () => {
    const { getByText } = render(
      <Button title="Outline" onPress={() => {}} variant="outline" />,
    );

    expect(getByText('Outline')).toBeTruthy();
  });
});
