import { describe, expect, it } from 'vitest';
import { PUZZLES, judgePuzzle, playPuzzleShot, puzzleState, settlePuzzle } from '../src/core/puzzles';
import { COIN_R, STRIKER_R, BOARD } from '../src/core/constants';
import { placementValid, resolveShot, strikerPos, validateShot } from '../src/core/rules';
import { World, makeBody } from '../src/core/physics';

describe('trick-shot puzzles', () => {
  it('have unique ids and sane budgets', () => {
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
    for (const p of PUZZLES) expect(p.par).toBeLessThanOrEqual(p.limit);
  });

  it('lay out legally: no overlaps, on the board, and the striker has somewhere to stand', () => {
    for (const p of PUZZLES) {
      const s = puzzleState(p);
      const on = s.coins.filter((c) => c.on);
      expect(on).toHaveLength(p.coins.length);
      for (let i = 0; i < on.length; i++) {
        expect(Math.abs(on[i].x)).toBeLessThanOrEqual(BOARD.half - COIN_R);
        expect(Math.abs(on[i].y)).toBeLessThanOrEqual(BOARD.half - COIN_R);
        for (let j = i + 1; j < on.length; j++) expect(Math.hypot(on[i].x - on[j].x, on[i].y - on[j].y)).toBeGreaterThan(2 * COIN_R);
      }
      expect([-1, -0.5, 0, 0.5, 1].some((t) => placementValid(s, 0, t))).toBe(true);
      void STRIKER_R;
    }
  });

  for (const p of PUZZLES)
    it(`${p.id} is solvable within par by its stored solution`, () => {
      let s = puzzleState(p);
      let done = false;
      p.solution.forEach((input, i) => {
        expect(validateShot(s, input)).toBeNull();
        const r = playPuzzleShot(p, s, input, i + 1);
        expect(r.step.fail).toBeNull();
        s = r.state;
        done = r.step.done;
      });
      expect(done).toBe(true);
      expect(p.solution.length).toBeLessThanOrEqual(p.par);
    });

  it('fails a clean puzzle when a black goes in, and a bank puzzle when the striker hits a coin first', () => {
    const clean = PUZZLES.find((p) => p.clean)!;
    let s = puzzleState(clean);
    const black = s.coins.find((c) => c.on && c.kind === 'black')!;
    const w = new World([makeBody(0, 'striker', 0, 252.6), makeBody(black.id, 'black', black.x, black.y)], false);
    w.bodies[1].active = false;
    w.pocketLog.push({ id: black.id, kind: 'black', pocket: 0, step: 1 });
    const out = resolveShot(s, { t: 0, dx: 0, dy: -1, power: 0.5 }, w);
    settlePuzzle(s);
    expect(judgePuzzle(clean, s, out, w, 1).fail).toBe('black');

    const bank = PUZZLES.find((p) => p.bank)!;
    s = puzzleState(bank);
    const target = s.coins.find((c) => c.on && c.kind === 'white')!;
    const sp = strikerPos(0, 0);
    const r = playPuzzleShot(bank, s, { t: 0, dx: target.x - sp.x, dy: target.y - sp.y, power: 0.6 }, 1);
    expect(r.world.strikerFirst).toBe('coin');
    expect(r.step.fail).toBe('bank');
  });

  it('runs out of shots', () => {
    const p = PUZZLES[0];
    const s = puzzleState(p);
    const r = playPuzzleShot(p, s, { t: -1, dx: 1, dy: -0.2, power: 0.1 }, p.limit);
    expect(r.step.done).toBe(false);
    expect(r.step.fail).toBe('shots');
  });
});
