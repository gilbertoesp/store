import { theme } from '../src/theme';

describe('theme', () => {
  it('exposes the core token groups', () => {
    expect(theme.colors).toBeDefined();
    expect(theme.spacing).toBeDefined();
    expect(theme.typography).toBeDefined();
    expect(theme.radii).toBeDefined();
    expect(theme.shadows).toBeDefined();
  });

  it('defines the essential color tokens', () => {
    expect(theme.colors.primary).toBeDefined();
    expect(theme.colors.background).toBeDefined();
    expect(theme.colors.surface).toBeDefined();
    expect(theme.colors.textPrimary).toBeDefined();
    expect(theme.colors.textSecondary).toBeDefined();
    expect(theme.colors.danger).toBeDefined();
  });

  it('provides a consistent spacing scale', () => {
    expect(theme.spacing.xs).toBe(8);
    expect(theme.spacing.md).toBe(16);
    expect(theme.spacing.lg).toBe(24);
  });

  it('provides typography variants with sizes', () => {
    expect(theme.typography.title.fontSize).toBeGreaterThan(20);
    expect(theme.typography.body.fontSize).toBe(16);
  });
});
