import { formatPrice, parsePrice } from '../src/utils/format';

describe('formatPrice', () => {
  it('formats a decimal string with currency and 2 decimals', () => {
    expect(formatPrice('89.99')).toBe('$89.99');
  });

  it('formats a number value', () => {
    expect(formatPrice(89.99)).toBe('$89.99');
  });

  it('formats whole amounts with 2 decimals', () => {
    expect(formatPrice('0')).toBe('$0.00');
    expect(formatPrice('150')).toBe('$150.00');
  });

  it('rounds fractional amounts to 2 decimals', () => {
    expect(formatPrice('149.995')).toBe('$150.00');
  });

  it('falls back to $0.00 for invalid input', () => {
    expect(formatPrice('abc')).toBe('$0.00');
    expect(formatPrice(NaN)).toBe('$0.00');
  });
});

describe('parsePrice', () => {
  it('parses a decimal string to a number', () => {
    expect(parsePrice('89.99')).toBe(89.99);
  });

  it('returns NaN for invalid input', () => {
    expect(Number.isNaN(parsePrice('abc'))).toBe(true);
  });
});
