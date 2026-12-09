import { describe, expect, it } from 'vitest';
import { ShotLog, coachReport } from '../src/game/coach';

const shot = (p: Partial<ShotLog>): ShotLog => ({ power: 0.5, scored: 0, strikerFoul: false, oppDown: 0, touched: true, queenCovered: false, ...p });

describe("coach's report", () => {
  it('says nothing about a couple of shots', () => {
    expect(coachReport([shot({}), shot({})])).toBeNull();
  });

  it('spots striker fouls on hard shots first', () => {
    const r = coachReport([shot({ power: 0.9, strikerFoul: true }), shot({ power: 0.95, strikerFoul: true }), shot({ scored: 1 }), shot({})])!;
    expect(r.tips[0]).toMatchObject({ key: 'coach.tip.strikerHard', params: { n: 2 }, drill: 'straight' });
    expect(r.fouls).toBe(2);
  });

  it('notices soft shots that never reach the coins', () => {
    const r = coachReport([shot({ power: 0.2, touched: false }), shot({ power: 0.25, touched: false }), shot({ scored: 1 })])!;
    expect(r.tips.map((t) => t.key)).toContain('coach.tip.tooSoft');
  });

  it('warns about pocketing the opponent', () => {
    const r = coachReport([shot({ oppDown: 1 }), shot({ oppDown: 1 }), shot({})])!;
    expect(r.tips.map((t) => t.key)).toContain('coach.tip.opponent');
  });

  it('praises accuracy and always gives at least one tip, at most three', () => {
    const good = coachReport([shot({ scored: 1 }), shot({ scored: 2 }), shot({ scored: 1 }), shot({})])!;
    expect(good.accuracy).toBe(75);
    expect(good.tips.map((t) => t.key)).toContain('coach.tip.accurate');
    const quiet = coachReport([shot({}), shot({}), shot({})])!;
    expect(quiet.tips.length).toBeGreaterThanOrEqual(1);
    const busy = coachReport([
      ...Array.from({ length: 4 }, () => shot({ power: 0.9, strikerFoul: true })),
      ...Array.from({ length: 4 }, () => shot({ power: 0.9 })),
      shot({ oppDown: 2 }),
      shot({ power: 0.2, touched: false }),
      shot({ power: 0.2, touched: false }),
    ])!;
    expect(busy.tips.length).toBe(3);
  });
});
