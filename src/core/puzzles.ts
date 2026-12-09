/**
 * Trick-shot puzzles: a fixed layout, a goal, and a shot budget. Each puzzle ships with a
 * solution that the test suite replays through the real physics, so every puzzle is
 * provably solvable within its par, and the "Show me" button can play it back.
 */
import { CoinKind, MatchState, PRESETS, ShotInput, ShotOutcome, createMatch, playShot } from './rules';
import { World } from './physics';

export type PuzzleGoal = 'whites' | 'queen';
export type PuzzleFail = 'black' | 'bank' | 'shots';

export interface Puzzle {
  id: string;
  goal: PuzzleGoal;
  coins: [CoinKind, number, number][];
  /** Shots for three stars. */
  par: number;
  /** Shots allowed in all. */
  limit: number;
  /** A black going in ends the attempt. */
  clean?: boolean;
  /** Every shot must touch a cushion before it touches a carrom man. */
  bank?: boolean;
  /** A known solution, replayed by the tests and by "Show me". */
  solution: ShotInput[];
}

export const PUZZLE_RULES = { ...PRESETS.gedara, preset: 'custom' as const, shotClock: 0 };

export function puzzleState(p: Puzzle): MatchState {
  const s = createMatch(PUZZLE_RULES, 2, 7);
  const used = new Set<number>();
  for (const c of s.coins) c.on = false;
  for (const [kind, x, y] of p.coins) {
    const c = s.coins.find((k) => k.kind === kind && !used.has(k.id))!;
    used.add(c.id);
    Object.assign(c, { x, y, on: true, by: -1, a: (c.id * 1.7) % 6.28 });
  }
  // with no queen in the layout, treat her as already covered so the last-coin rule stays out of the way
  if (!p.coins.some(([k]) => k === 'queen')) s.queen = { state: 'covered', team: 0 };
  s.shotNo = 1; // no break rules in puzzles
  return s;
}

export interface PuzzleStep {
  done: boolean;
  fail: PuzzleFail | null;
}

/** Judge a finished shot. `shots` counts this shot. */
export function judgePuzzle(p: Puzzle, after: MatchState, out: ShotOutcome, world: World | null, shots: number): PuzzleStep {
  if (p.clean && out.pocketed.some((c) => c.kind === 'black')) return { done: false, fail: 'black' };
  if (p.bank && world && world.strikerFirst === 'coin') return { done: false, fail: 'bank' };
  const done = p.goal === 'whites' ? !after.coins.some((c) => c.on && c.kind === 'white') : after.queen.state === 'covered';
  if (done) return { done: true, fail: null };
  return { done: false, fail: shots >= p.limit ? 'shots' : null };
}

/** Puzzles are solo: whatever happened, the same player shoots next. */
export function settlePuzzle(s: MatchState): void {
  s.turn = 0;
  s.phase = 'aiming';
}

export function playPuzzleShot(p: Puzzle, s: MatchState, input: ShotInput, shots: number) {
  const r = playShot(s, input);
  settlePuzzle(r.state);
  return { ...r, step: judgePuzzle(p, r.state, r.outcome, r.world, shots) };
}

export function starsFor(p: Puzzle, shots: number): number {
  if (shots <= p.par) return 3;
  if (shots <= p.par + 1) return 2;
  return 1;
}

export const PUZZLES: Puzzle[] = [
  {
    id: 'p01',
    goal: 'whites',
    coins: [['white', -132, -78]],
    par: 1,
    limit: 3,
    solution: [
      { t: 0.41666666666666674, dx: -200.74336191297542, dy: -302.4080871040175, power: 0.34212501407804874 },
    ],
  },
  {
    id: 'p02',
    goal: 'whites',
    coins: [['white', -205, -200], ['white', 215, -230]],
    par: 2,
    limit: 4,
    solution: [
      { t: 0.6, dx: 0.5877852522924731, dy: -0.8090169943749475, power: 0.78 },
    ],
  },
  {
    id: 'p03',
    goal: 'whites',
    coins: [['white', -305, -150]],
    par: 1,
    limit: 3,
    solution: [
      { t: -1, dx: -78.27203796961126, dy: -367.31509961381573, power: 0.32141923956377694 },
    ],
  },
  {
    id: 'p04',
    goal: 'whites',
    coins: [['white', -250, -290], ['black', -120, -140]],
    par: 1,
    limit: 3,
    bank: true,
    solution: [
      { t: 1, dx: 698.618969928271, dy: -524.237550008774, power: 0.5113690822810775 },
    ],
  },
  {
    id: 'p05',
    goal: 'whites',
    coins: [['white', -150, -210], ['black', -110, -60], ['black', -40, -60]],
    par: 1,
    limit: 3,
    clean: true,
    solution: [
      { t: -1, dx: 98.72169615779478, dy: -441.9659234096777, power: 0.5282547684706459 },
    ],
  },
  {
    id: 'p06',
    goal: 'queen',
    coins: [['queen', -120, -150], ['white', 150, -180]],
    par: 2,
    limit: 4,
    solution: [
      { t: 0.4, dx: 0.49999999999999994, dy: -0.8660254037844387, power: 0.95 },
      { t: -1, dx: -115.32297814931681, dy: -467.1828424802976, power: 0.3282463716523629 },
    ],
  },
  {
    id: 'p07',
    goal: 'whites',
    coins: [['white', -300, 300], ['black', -60, 120]],
    par: 1,
    limit: 3,
    solution: [
      { t: -1, dx: -55.373445199165616, dy: -1225.8734451991654, power: 0.5476790551730574 },
    ],
  },
  {
    id: 'p08',
    goal: 'whites',
    coins: [['white', -220, -230], ['white', 0, -300], ['white', 230, -180], ['black', -120, -150], ['black', 100, -230], ['black', 200, 60]],
    par: 3,
    limit: 6,
    clean: true,
    solution: [
      { t: 1, dx: -0.15643446504023087, dy: -0.9876883405951378, power: 0.95 },
      { t: 0.25, dx: -248.2306789537209, dy: -458.13351230372314, power: 0.35377037236025655 },
    ],
  },
  {
    id: 'p09',
    goal: 'whites',
    coins: [['white', -250, -250], ['white', -200, -200]],
    par: 1,
    limit: 2,
    solution: [
      { t: 0.75, dx: 758.9484451991657, dy: -477.07344519916563, power: 0.6246752680061124 },
    ],
  },
  {
    id: 'p10',
    goal: 'queen',
    coins: [['queen', 0, -160], ['black', -36, -160], ['black', 36, -160], ['black', 0, -196], ['white', -210, -250], ['white', 230, -260]],
    par: 2,
    limit: 5,
    clean: true,
    solution: [
      { t: -0.4, dx: -0.5446390350150271, dy: -0.838670567945424, power: 0.95 },
    ],
  },
  {
    id: 'p11',
    goal: 'whites',
    coins: [['white', 280, -250], ['white', 245, -292], ['black', 300, -195], ['black', 195, -300]],
    par: 2,
    limit: 4,
    clean: true,
    solution: [
      { t: -1, dx: 0.7071067811865475, dy: -0.7071067811865476, power: 0.95 },
    ],
  },
  {
    id: 'p12',
    goal: 'whites',
    coins: [['white', -250, -250], ['white', -60, -280], ['white', 120, -90], ['white', 260, -200], ['white', -280, 40], ['black', -150, -170], ['black', 40, -200], ['black', 200, -260], ['black', -200, -40]],
    par: 5,
    limit: 9,
    clean: true,
    solution: [
      { t: 0.6, dx: -0.6293203910498374, dy: -0.7771459614569709, power: 0.95 },
      { t: -0.6, dx: -0.7771459614569708, dy: -0.6293203910498375, power: 0.95 },
      { t: -1, dx: -132.86706890194247, dy: -1133.3810626746947, power: 0.5539154007961531 },
    ],
  },
];
