import type { ReactNode } from 'react';
import { L, t } from '../../shared/i18n/strings.js';
import { BackButton } from '../../shared/ui/PageHeader.js';
import type { Finale } from './types.js';

/**
 * ✅ YOU'RE READY on screen — Mission 30's finale, the end of the Core 30 journey. PURE presentation (the player's
 * `FinaleScreen` records the completion and decides whether to celebrate): the headline, one line, the day's moments and
 * one honest line of progress, then two quiet actions. No score, percentage, XP, streak or timer — and never a claim of
 * fluency: READY earned travel confidence, not a language.
 */
export function FinaleView({ finale, tally, celebrate, confetti, onBack, onHome, onReplay }: {
  finale: Finale;
  tally: { done: number; total: number; complete: boolean };
  /** The first completion only: one confetti burst (a replay ends calmly). */
  celebrate: boolean;
  confetti?: ReactNode;
  onBack: () => void;
  onHome: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="screen finale-screen" data-finale={celebrate ? 'first' : 'again'}>
      {celebrate && confetti}
      <div className="topbar">
        <BackButton onBack={onBack} />
        <span style={{ width: 44 }} />
      </div>
      <div className="screen-scroll no-nav">
        <div className="finale">
          <h1 className="finale-title">{L(finale.title)}</h1>
          <p className="finale-body">{L(finale.body)}</p>
          <ul className="finale-moments">
            {finale.moments.map((m) => (
              <li key={m.icon} data-moment={m.icon}><span aria-hidden>{m.icon}</span> {L(m.label)}</li>
            ))}
          </ul>
          <p className="finale-tally" data-complete={tally.complete}>
            <strong>{tally.complete ? t('finaleAllMissions', { n: tally.total }) : t('finaleSomeMissions', { done: tally.done, total: tally.total })}</strong>
          </p>
        </div>
      </div>
      <div className="action-zone finale-actions">
        <button className="btn-primary" data-finale-action="home" onClick={onHome}>{t('backToReady')}</button>
        <button className="btn-ghost" data-finale-action="replay" onClick={onReplay}>{t('replayTheDay')}</button>
      </div>
    </div>
  );
}
