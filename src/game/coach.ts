/** Coach's report: turn how a player actually shot into a few concrete, kind tips. */

export interface ShotLog {
  power: number;
  /** Own coins (or any, in freestyle) that stayed down. */
  scored: number;
  /** The striker went in. */
  strikerFoul: boolean;
  /** Opponent's coins this shot pocketed. */
  oppDown: number;
  /** The striker touched at least one carrom man. */
  touched: boolean;
  queenCovered: boolean;
}

export interface CoachTip {
  key: string;
  params?: Record<string, number>;
  /** A practice drill that trains this, if any. */
  drill?: string;
}

export interface CoachReport {
  shots: number;
  /** Share of shots that pocketed at least one of your coins, 0..100. */
  accuracy: number;
  /** Average power, 0..100. */
  avgPower: number;
  fouls: number;
  tips: CoachTip[];
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export function coachReport(log: ShotLog[]): CoachReport | null {
  if (log.length < 3) return null; // too little to say anything useful
  const n = log.length;
  const pots = log.filter((s) => s.scored > 0).length;
  const fouls = log.filter((s) => s.strikerFoul);
  const avgPower = log.reduce((a, s) => a + s.power, 0) / n;
  const hardMisses = log.filter((s) => s.power > 0.82 && s.scored === 0).length;
  const softNoTouch = log.filter((s) => !s.touched && s.power < 0.35).length;
  const noTouch = log.filter((s) => !s.touched).length;
  const oppDown = log.reduce((a, s) => a + s.oppDown, 0);
  const tips: (CoachTip & { weight: number })[] = [];

  if (fouls.length >= 2) {
    const hard = fouls.filter((s) => s.power > 0.7).length;
    tips.push(hard >= fouls.length / 2 ? { key: 'coach.tip.strikerHard', params: { n: fouls.length }, drill: 'straight', weight: 9 } : { key: 'coach.tip.striker', params: { n: fouls.length }, drill: 'cut', weight: 8 });
  }
  if (hardMisses >= 3 && hardMisses / n >= 0.25) tips.push({ key: 'coach.tip.tooHard', params: { n: hardMisses }, drill: 'straight', weight: 7 });
  if (softNoTouch >= 2) tips.push({ key: 'coach.tip.tooSoft', params: { n: softNoTouch }, drill: 'straight', weight: 6 });
  else if (noTouch >= 3) tips.push({ key: 'coach.tip.noTouch', params: { n: noTouch }, drill: 'rebound', weight: 6 });
  if (oppDown >= 2) tips.push({ key: 'coach.tip.opponent', params: { n: oppDown }, drill: 'cluster', weight: 5 });
  if (log.some((s) => s.queenCovered)) tips.push({ key: 'coach.tip.queen', weight: 3 });
  if (pct(pots, n) >= 45) tips.push({ key: 'coach.tip.accurate', params: { pct: pct(pots, n) }, weight: 4 });
  if (tips.length === 0) tips.push({ key: 'coach.tip.cut', drill: 'cut', weight: 1 });

  return {
    shots: n,
    accuracy: pct(pots, n),
    avgPower: Math.round(avgPower * 100),
    fouls: fouls.length,
    tips: tips
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3)
      .map(({ weight: _w, ...t }) => (void _w, t)),
  };
}
