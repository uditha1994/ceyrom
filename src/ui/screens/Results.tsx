import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cloneState, teamOf } from '../../core/rules';
import { drawShotCard, shareOrSave } from '../../game/shotcard';
import { loadAiPrefs, makeAiSession, makeSolo } from '../../game/sessions';
import { fmtDate, fmtNumber } from '../../i18n';
import { net } from '../../net/client';
import { levelFor, useApp, useProfile, useSettings } from '../../store/stores';
import { Avatar, PetalRule } from '../components/Art';
import { IconBulb, IconRefresh, IconShare, IconTrophy } from '../components/Icons';
import type { CoachReport } from '../../game/coach';
import { Button, Screen } from '../components/Kit';

export function Results() {
  const { t } = useTranslation();
  const result = useApp((s) => s.result);
  const start = useApp((s) => s.startSession);
  const go = useApp((s) => s.go);
  const toast = useApp((s) => s.toast);
  const xp = useProfile((s) => s.xp);
  useEffect(() => {
    if (!result) go('menu', { replace: true });
  }, [result, go]);
  if (!result) return null;
  const { state, session, myTeam } = result;
  // pass-and-play and spectating have no "you": name the winners instead
  const local = session.kind === 'local' || !!session.spectator;
  const toMenu = () => {
    if (session.kind === 'online') net.leaveRoom(); // don't keep a seat in a finished room
    go('menu', { replace: true });
  };
  const won = state.winner === myTeam;
  const draw = state.winner === -1;
  const headline = local
    ? draw
      ? t('results.draw')
      : t('results.teamWins', { name: teamName(session, state.winner), count: session.seats / 2 })
    : draw
      ? t('results.draw')
      : won
        ? t('results.won')
        : t('results.lost');
  const best = state.bestShot;
  const levelNow = levelFor(xp);
  const levelBefore = levelFor(xp - result.xp);

  const saveBestShot = async () => {
    if (!best) return;
    // rebuild the board as it was just before the shot
    const pre = cloneState(state);
    pre.coins = best.coins.map((c) => ({ ...c }));
    pre.turn = best.seat;
    pre.phase = 'aiming';
    pre.config = { ...pre.config, mods: best.mods };
    const look = useSettings.getState();
    const canvas = drawShotCard(pre, best.input, {
      headline: best.scored >= 2 ? t('highlight.kind.multi', { n: best.scored }) : t('results.shotOfMatch'),
      byline: `${session.players[best.seat]?.name ?? ''} · ${fmtDate(Date.now())}`,
      footer: t('highlight.footer'),
    }, { board: look.board, striker: look.striker });
    const r = await shareOrSave(canvas, 'ceyrom-shot-of-the-match.png', 'Ceyrom');
    if (r === 'saved') toast(t('highlight.saved'), 'good');
    if (r === 'failed') toast(t('highlight.failed'), 'bad');
  };

  const rematch = () => {
    if (session.kind === 'ai') start(makeAiSession({ ...loadAiPrefs(), difficulty: session.difficulty ?? 'medium' }));
    else if (session.kind === 'online') {
      if (!session.spectator) net.send({ type: 'rematch' });
      go('lobby', { replace: true });
    } else start({ ...session, seed: (Math.random() * 1e9) | 0, initialState: undefined });
  };

  return (
    <Screen className={`results ${won && !local ? 'won' : ''}`} id="screen-results">
      <section className="results-head rise">
        <IconTrophy size={44} />
        <h1>{headline}</h1>
        {result.forfeit && <p className="muted">{t('results.forfeit')}</p>}
        <div className="scoreline">
          {[0, 1].map((team) => (
            <div key={team} className={`score-side${state.winner === team ? ' win' : ''}`}>
              <div className="avatars">
                {session.players
                  .map((p, i) => ({ p, i }))
                  .filter(({ i }) => teamOf(i) === team)
                  .map(({ p, i }) => (
                    <Avatar key={i} id={p.avatar} size={48} />
                  ))}
              </div>
              <strong>{teamName(session, team)}</strong>
              <span className="big-num">{fmtNumber(state.scores[team])}</span>
            </div>
          ))}
        </div>
      </section>

      <PetalRule />

      <section className="stats-grid">
        <table className="stats-table">
          <thead>
            <tr>
              <th scope="col">{t('results.player')}</th>
              <th scope="col">{t('results.shots')}</th>
              <th scope="col">{t('results.pocketed')}</th>
              <th scope="col">{t('results.fouls')}</th>
              <th scope="col">{t('results.queens')}</th>
            </tr>
          </thead>
          <tbody>
            {state.stats.map((s, i) => (
              <tr key={i}>
                <th scope="row">{session.players[i]?.name}</th>
                <td>{fmtNumber(s.shots)}</td>
                <td>{fmtNumber(s.pocketed)}</td>
                <td>{fmtNumber(s.fouls)}</td>
                <td>{fmtNumber(s.queens)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="side-stats">
          <div className="stat-card">
            <small>{t('results.boards')}</small>
            <strong>{fmtNumber(state.results.length)}</strong>
          </div>
          {best && (
            <div className="stat-card">
              <small>{t('results.shotOfMatch')}</small>
              <strong>{t('results.shotOfMatchBody', { name: session.players[best.seat]?.name, n: best.scored, count: best.scored, board: best.board })}</strong>
              <Button variant="ghost" size="sm" icon={<IconShare size={16} />} onClick={() => void saveBestShot()} id="btn-best-card">
                {t('highlight.card')}
              </Button>
            </div>
          )}
          {!local && (
            <div className="stat-card">
              <small>{t('results.xp')}</small>
              <strong>
                +{fmtNumber(result.xp)} XP{levelNow > levelBefore ? ` · ${t('results.levelUp', { n: levelNow })}` : ''}
              </strong>
            </div>
          )}
          {result.ratingDelta !== undefined && result.ratingDelta !== 0 && (
            <div className="stat-card">
              <small>{t('profile.rating')}</small>
              <strong className={result.ratingDelta > 0 ? 'good' : 'bad'}>
                {result.ratingDelta > 0 ? '+' : ''}
                {fmtNumber(result.ratingDelta)}
              </strong>
            </div>
          )}
          {result.achievements.map((a) => (
            <div key={a} className="stat-card ach">
              <small>{t('results.unlocked')}</small>
              <strong>{t(`ach.${a}.title`)}</strong>
            </div>
          ))}
        </div>
      </section>

      {result.coach && <CoachNotes report={result.coach} />}

      <div className="results-actions">
        <Button variant="secondary" size="lg" onClick={toMenu}>
          {t('common.menu')}
        </Button>
        <Button size="lg" icon={<IconRefresh />} onClick={rematch} id="btn-rematch">
          {t('results.rematch')}
        </Button>
      </div>
    </Screen>
  );
}

function CoachNotes({ report }: { report: CoachReport }) {
  const { t } = useTranslation();
  const start = useApp((s) => s.startSession);
  return (
    <section className="coach" aria-labelledby="coach-title">
      <h2 id="coach-title">
        <IconBulb size={22} /> {t('coach.title')}
      </h2>
      <div className="coach-stats">
        <div>
          <strong>{fmtNumber(report.accuracy)}%</strong>
          <small>{t('coach.accuracy')}</small>
        </div>
        <div>
          <strong>{fmtNumber(report.avgPower)}%</strong>
          <small>{t('coach.avgPower')}</small>
        </div>
        <div>
          <strong>{fmtNumber(report.fouls)}</strong>
          <small>{t('coach.fouls')}</small>
        </div>
      </div>
      <ul className="coach-tips">
        {report.tips.map((tip) => (
          <li key={tip.key}>
            <p>{t(tip.key, tip.params)}</p>
            {tip.drill && (
              <Button variant="secondary" size="sm" onClick={() => start(makeSolo('practice', tip.drill))}>
                {t('coach.practice', { drill: t(`drill.${tip.drill}.title`) })}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function teamName(session: { players: { name: string }[]; seats: number }, team: number): string {
  if (team < 0) return '';
  return session.players
    .filter((_, i) => teamOf(i) === team)
    .map((p) => p.name)
    .join(' & ');
}
