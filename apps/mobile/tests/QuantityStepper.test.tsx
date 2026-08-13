import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import QuantityStepper from '../src/components/ui/QuantityStepper';

describe('QuantityStepper', () => {
  it('renders the current quantity', () => {
    const { getByText } = render(<QuantityStepper quantity={2} onChange={() => {}} />);

    expect(getByText('2')).toBeTruthy();
  });

  it('increments and decrements via onChange', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(
      <QuantityStepper quantity={1} onChange={onChange} />,
    );

    fireEvent.press(getByLabelText('Increase quantity'));
    expect(onChange).toHaveBeenCalledWith(2);

    fireEvent.press(getByLabelText('Decrease quantity'));
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('does not go below the minimum', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(
      <QuantityStepper quantity={1} onChange={onChange} min={1} />,
    );

    fireEvent.press(getByLabelText('Decrease quantity'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not exceed the maximum', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(
      <QuantityStepper quantity={5} onChange={onChange} max={5} />,
    );

    fireEvent.press(getByLabelText('Increase quantity'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
