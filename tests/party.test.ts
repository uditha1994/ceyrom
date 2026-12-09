import { describe, expect, it } from 'vitest';
import { PARTY_CARDS, drawPartyCard } from '../src/core/party';
import { PRESETS, createMatch, playShot } from '../src/core/rules';
import { makeRng } from '../src/core/rng';

const travel = (mods?: object) => {
  const s = createMatch({ ...PRESETS.casual, mods }, 2, 3);
  s.coins.forEach((c) => (c.on = false)); // empty board: just the striker
  const r = playShot(s, { t: 0, dx: 0, dy: -1, power: 0.45 }); // straight up and back: never near a pocket
  expect(r.world.pocketLog).toHaveLength(0);
  return r.world.steps;
};

describe('party mode', () => {
  it('never deals the same board twice in a row', () => {
    const rng = makeRng(9);
    let prev: string | undefined;
    for (let i = 0; i < 200; i++) {
      const c = drawPartyCard(rng, prev);
      expect(c.id).not.toBe(prev);
      prev = c.id;
    }
  });

  it('changes how the board plays', () => {
    const base = travel();
    expect(travel(PARTY_CARDS.find((c) => c.id === 'butter')!.mods)).toBeGreaterThan(base * 1.4);
    expect(travel(PARTY_CARDS.find((c) => c.id === 'sand')!.mods)).toBeLessThan(base * 0.8);
  });

  it('leaves the standard board exactly as it was', () => {
    const a = createMatch(PRESETS.casual, 2, 5);
    const b = createMatch({ ...PRESETS.casual, mods: {} }, 2, 5);
    const input = { t: 0.1, dx: 0.02, dy: -1, power: 1 };
    expect(JSON.stringify(playShot(a, input).state.coins)).toBe(JSON.stringify(playShot(b, input).state.coins));
  });
});
