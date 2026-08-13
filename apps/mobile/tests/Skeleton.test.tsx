import React from 'react';
import { render } from '@testing-library/react-native';
import Skeleton from '../src/components/ui/Skeleton';

describe('Skeleton', () => {
  it('renders a block with the given dimensions', () => {
    const { getByTestId } = render(<Skeleton width={100} height={20} />);

    const skeleton = getByTestId('skeleton');

    expect(skeleton).toBeTruthy();
    expect(skeleton.props.style).toMatchObject({ width: 100, height: 20 });
  });
});
