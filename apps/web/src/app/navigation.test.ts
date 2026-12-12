import { describe, expect, it } from 'vitest';
import { ALL_NAV_ITEMS, NAV_GROUPS } from './navigation';

describe('navigation', () => {
  it('matches the specified sidebar groups in order', () => {
    expect(NAV_GROUPS.map((g) => g.label)).toEqual([
      'Overview',
      'Business Operations',
      'AI Intelligence',
      'Reports & Monitoring',
      'Administration',
    ]);
  });

  it('has 26 unique routes', () => {
    const paths = ALL_NAV_ITEMS.map((i) => i.path);
    expect(paths).toHaveLength(26);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('assigns every item a valid roadmap phase', () => {
    for (const item of ALL_NAV_ITEMS) {
      expect(item.phase).toBeGreaterThanOrEqual(1);
      expect(item.phase).toBeLessThanOrEqual(11);
    }
  });
});
