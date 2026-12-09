import { describe, expect, it } from 'vitest';
import { ALL_NAMES, NAME_POOL, pickNames } from '../src/game/names';

describe('opponent names', () => {
  it('has unique names from all four groups', () => {
    expect(new Set(ALL_NAMES).size).toBe(ALL_NAMES.length);
    for (const group of Object.values(NAME_POOL)) expect(group.length).toBeGreaterThanOrEqual(20);
  });

  it('draws distinct names and skips avoided ones', () => {
    for (let i = 0; i < 200; i++) {
      const avoid = pickNames(12);
      const got = pickNames(3, [...avoid, 'kasun']);
      expect(new Set(got).size).toBe(3);
      for (const n of got) {
        expect(avoid).not.toContain(n);
        expect(n).not.toBe('Kasun');
      }
    }
  });

  it('is random, not a fixed order', () => {
    const firsts = new Set(Array.from({ length: 100 }, () => pickNames(1)[0]));
    expect(firsts.size).toBeGreaterThan(30);
  });

  it('falls back to the full pool when nearly everything is avoided', () => {
    expect(pickNames(3, ALL_NAMES.slice(1))).toHaveLength(3);
  });
});
