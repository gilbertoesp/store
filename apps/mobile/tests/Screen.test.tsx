import React from 'react';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import Screen from '../src/components/ui/Screen';

describe('Screen', () => {
  it('renders children inside a themed container', () => {
    const { getByText } = render(
      <Screen>
        <Text>Hello</Text>
      </Screen>,
    );

    expect(getByText('Hello')).toBeTruthy();
  });
});
