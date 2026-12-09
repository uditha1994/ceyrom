import { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { BOARD, POCKETS } from '../../core/constants';
import { PUZZLES, Puzzle } from '../../core/puzzles';
import { makeSolo } from '../../game/sessions';
import { fmtNumber } from '../../i18n';
import { useApp, useProfile } from '../../store/stores';
import { IconLock } from '../components/Icons';
import { Screen, TopBar } from '../components/Kit';

export function Stars({ n, of = 3, size = 16 }: { n: number; of?: number; size?: number }) {
  return (
    <span className="stars" style={{ '--star': `${size}px` } as CSSProperties} aria-hidden>
      {Array.from({ length: of }, (_, i) => (
        <i key={i} className={i < n ? 'on' : ''} />
      ))}
    </span>
  );
}

/** A small top-down sketch of the puzzle's layout. */
export function PuzzleMap({ p, size = 96 }: { p: Puzzle; size?: number }) {
  const H = BOARD.half;
  const fill = (k: string) => (k === 'white' ? '#EEDFC2' : k === 'black' ? '#2E241E' : '#A33326');
  return (
    <svg viewBox={`${-H - 14} ${-H - 14} ${2 * H + 28} ${2 * H + 28}`} width={size} height={size} className="puzzle-map" aria-hidden>
      <rect x={-H - 14} y={-H - 14} width={2 * H + 28} height={2 * H + 28} rx="22" fill="var(--wood)" />
      <rect x={-H} y={-H} width={2 * H} height={2 * H} fill="var(--board-surface)" />
      <line x1={-BOARD.baseHalf} x2={BOARD.baseHalf} y1={BOARD.baseline} y2={BOARD.baseline} stroke="#6F4535" strokeWidth="5" strokeDasharray="14 10" />
      {POCKETS.map((q, i) => (
        <circle key={i} cx={q.x} cy={q.y} r={BOARD.pocketR + 4} fill="#140c08" />
      ))}
      {p.coins.map(([k, x, y], i) => (
        <circle key={i} cx={x} cy={y} r={30} fill={fill(k)} stroke="#C6A878" strokeWidth="5" />
      ))}
    </svg>
  );
}

export function PuzzlesScreen() {
  const { t } = useTranslation();
  const start = useApp((s) => s.startSession);
  const best = useProfile((s) => s.puzzles);
  const total = PUZZLES.reduce((a, p) => a + (best[p.id] ?? 0), 0);
  return (
    <Screen id="screen-puzzles">
      <TopBar title={t('puzzle.title')} right={<span className="badge stars-badge">★ {fmtNumber(total)} / {fmtNumber(PUZZLES.length * 3)}</span>} />
      <p className="muted puzzles-intro">{t('puzzle.intro')}</p>
      <ol className="puzzle-grid">
        {PUZZLES.map((p, i) => {
          const locked = i > 0 && !(best[PUZZLES[i - 1].id] > 0);
          const stars = best[p.id] ?? 0;
          return (
            <li key={p.id}>
              <button type="button" className={`puzzle-card${locked ? ' locked' : ''}${stars === 3 ? ' perfect' : ''}`} disabled={locked} onClick={() => start(makeSolo('puzzle', p.id))}>
                <span className="puzzle-no">{fmtNumber(i + 1)}</span>
                <PuzzleMap p={p} />
                <strong>{t(`puzzle.name.${p.id}`)}</strong>
                <span className="puzzle-chips">
                  <span className="chip-mini">{t(p.goal === 'queen' ? 'puzzle.goalQueenShort' : 'puzzle.goalWhitesShort')}</span>
                  {p.clean && <span className="chip-mini">{t('puzzle.clean')}</span>}
                  {p.bank && <span className="chip-mini">{t('puzzle.bank')}</span>}
                </span>
                {locked ? (
                  <small className="muted">
                    <IconLock size={14} /> {t('puzzle.locked')}
                  </small>
                ) : (
                  <span className="puzzle-foot">
                    <Stars n={stars} />
                    <small className="muted">{t('puzzle.par', { n: p.par })}</small>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </Screen>
  );
}
