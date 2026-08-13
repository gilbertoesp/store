import { validateCheckout, isValidCheckout } from '../src/utils/checkout';

describe('validateCheckout', () => {
  it('returns no errors for a valid form', () => {
    const errors = validateCheckout({ customerName: 'John Doe', customerPhone: '+1234567890' });

    expect(errors).toEqual({});
  });

  it('flags an empty customer name', () => {
    const errors = validateCheckout({ customerName: '', customerPhone: '+1234567890' });

    expect(errors.customerName).toBe('Name is required');
    expect(errors.customerPhone).toBeUndefined();
  });

  it('flags a whitespace-only customer name', () => {
    const errors = validateCheckout({ customerName: '   ', customerPhone: '+1234567890' });

    expect(errors.customerName).toBe('Name is required');
  });

  it('flags an empty customer phone', () => {
    const errors = validateCheckout({ customerName: 'John Doe', customerPhone: '  ' });

    expect(errors.customerPhone).toBe('Phone is required');
    expect(errors.customerName).toBeUndefined();
  });

  it('flags both fields when both are empty', () => {
    const errors = validateCheckout({ customerName: '', customerPhone: '' });

    expect(errors.customerName).toBe('Name is required');
    expect(errors.customerPhone).toBe('Phone is required');
  });
});

describe('isValidCheckout', () => {
  it('returns true only when all fields are valid', () => {
    expect(isValidCheckout({ customerName: 'John Doe', customerPhone: '+1234567890' })).toBe(true);
    expect(isValidCheckout({ customerName: '', customerPhone: '+1234567890' })).toBe(false);
    expect(isValidCheckout({ customerName: 'John Doe', customerPhone: '' })).toBe(false);
  });
});
