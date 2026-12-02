import { useEffect } from 'react';
import { L, t } from '../../shared/i18n/strings.js';
import { speak } from '../../shared/audio/tts.js';
import { useAppStore } from '../../shared/stores/appStore.js';
import { feedbackWrong } from '../../shared/ui/feedbackCue.js';
import { success, tap } from '../../shared/ui/haptics.js';
import { softChime } from '../../shared/audio/sfx.js';
import { TargetText } from '../foundation/TappableText.js';
import { useBootcampStore } from './bootcampStore.js';
import { NpcFigure, YouLine } from './ConvoScene.js';
import { npcFor } from './npcCast.js';
import {
  SCAN_SKILL, cityScreen, isCityRestorable, proceed, respond, routeProgress, screenSpeech, startCity,
  type CityFact, type CityPlan, type CitySkill, type CityState, type RunTurn, type ScanCapability,
} from './cityCheckpoint.js';
import type { SpokenLine } from './types.js';
import type { StepOf } from './practiceEngines.js';
import { citySceneImage } from './cityCheckpointVisuals.js';

/**
 * Mission 24's city checkpoint on screen. Everything shown comes from `cityScreen` (pure); every answer
 * goes through `respond` / `proceed` and is SAVED at once, so leaving or reloading resumes exactly here.
 * The options are on screen the moment a line appears — the other person's audio plays alongside, the
 * learner may answer mid-sentence, and any new speech cancels the old one (`speak`). No score, no
 * percentage, no timer: a right answer simply moves the day on.
 */

const speakL = (text: string, rate: number): ReturnType<typeof speak> => speak(text, useAppStore.getState().learningLang, rate);
/** Whose figure speaks: the station's staff, the waiter, or a person. */
const CAST: Partial<Record<CitySkill, string>> = { ticket: 'public-transport', route: 'public-transport', problem: 'restaurant-meal' };
const STOP_CAST: Record<RunTurn['stop'], string | undefined> = { transport: 'public-transport', locals: undefined, problem: 'restaurant-meal', 'catch-up': undefined };

export function CityCheckpointStep({ step, onDone }: { step: StepOf<'cityCheckpoint'>; onDone: () => void }) {
  const plan = step.plan;
  const saved = useBootcampStore((s) => (s.activeDay === null ? undefined : s.checkpoints[String(s.activeDay)]));
  const save = useBootcampStore((s) => s.saveCheckpoint);
  const addReceipt = useBootcampStore((s) => s.addReceipt);
  const recordDrill = useBootcampStore((s) => s.recordDrill);
  const state: CityState = isCityRestorable(plan, saved) ? saved : startCity(plan);
  useEffect(() => {
    if (!isCityRestorable(plan, saved)) save(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <CityView
      plan={plan} state={state} onChange={save}
      onAnswer={(itemId, ok) => recordDrill(itemId, 'simulator', ok ? 'pass' : 'fail')}
      onDone={() => { addReceipt(`${L(plan.copy.readyTitle)} — ${L(plan.copy.readyBody)}`); onDone(); }}
    />
  );
}

/** The checkpoint for a given state — pure presentation: every change goes out through `onChange`. */
export function CityView({ plan, state, onChange, onAnswer, onDone }: {
  plan: CityPlan; state: CityState; onChange: (next: CityState) => void; onAnswer?: (itemId: string, ok: boolean) => void; onDone: () => void;
}) {
  const screen = cityScreen(plan, state);
  const sceneImage = citySceneImage(plan, screen);
  const speechKey = `${state.phase}.${state.cursor}.${state.beat}.${state.misses}`;
  useEffect(() => {
    const line = screenSpeech(screen);
    if (line) void speakL(line.text, line.rate); // never awaited: nothing waits for the audio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speechKey]);
  const go = onChange;
  const next = () => { tap(); go(proceed(plan, state)); };
  const phaseLabel = state.phase === 'ready' ? null : L(plan.copy[state.phase]);
  // The conversation keeps going: what you just said stays on screen as the other person answers.
  const last = state.attempts.at(-1);
  const lastTurn = last?.phase === 'run' && last.correct ? plan.run.find((x) => x.id === last.task) : undefined;
  const nowTurn = state.phase === 'run' ? plan.run.find((x) => x.id === state.agenda[state.cursor]) : undefined;
  const youSaid = lastTurn && nowTurn && lastTurn.stop === nowTurn.stop && state.beat === 'ask' && state.misses === 0 ? lastTurn.options.find((o) => o.id === lastTurn.correct)!.text : undefined;

  return (
    <div className="pcanvas checkpoint city-checkpoint" data-engine="city-checkpoint" data-checkpoint={plan.id} data-phase={state.phase} data-beat={state.beat} data-misses={state.misses} data-task={screen.kind === 'meaning' || screen.kind === 'say' ? screen.task.id : undefined}>
      <CityRoute plan={plan} state={state} />
      {phaseLabel && <p className="city-phase" data-phase={state.phase}>{phaseLabel}</p>}
      {sceneImage && <img className="city-scene-image" src={`${import.meta.env.BASE_URL}${sceneImage}`} alt="" draggable={false} />}
      {screen.kind === 'meaning' && (
        <>
          <Speaker cast={CAST[screen.task.skill]} line={screen.task.cue} slow={false} />
          <p className="city-question">{L(screen.task.question)}</p>
          <div className="action-zone city-options">
            {screen.options.map((o) => (
              <button key={o.id} className="btn-secondary btn-reply city-meaning" data-option={o.id} onClick={() => {
                tap();
                // The scan gives no verdict; a fix check does.
                if (state.phase !== 'scan') { if (o.id === screen.task.correct) { success(); softChime(); } else feedbackWrong(); }
                go(respond(plan, state, o.id));
              }}>
                <span aria-hidden>{o.emoji}</span> <span dir="auto">{L(o.label)}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {screen.kind === 'say' && (
        <>
          <Facts facts={screen.stop ? screen.stop.facts : screen.task.fact ? [screen.task.fact] : []} />
          {screen.task.before && <YouLine><TargetText text={screen.task.before} /></YouLine>}
          {youSaid && <YouLine><TargetText text={youSaid} /></YouLine>}
          <Speaker cast={screen.stop ? STOP_CAST[screen.stop.id] : CAST[screen.task.skill]} line={screen.task.cue} slow={screen.slow} slowLabel={L(plan.copy.slow)} gloss={screen.task.gloss ? L(screen.task.gloss) : undefined} />
          {screen.hint && <p className="scene-note city-hint" data-hint>{L(screen.hint)}</p>}
          <div className="action-zone checkpoint-say city-options">
            {screen.options.map((o) => (
              <button key={o.id} className="btn-secondary btn-reply" data-option={o.id} onClick={() => {
                const right = o.id === screen.task.correct;
                tap();
                if (right) { success(); softChime(); void speakL(o.text, 0.95); } else feedbackWrong();
                onAnswer?.(o.itemId, right);
                go(respond(plan, state, o.id));
              }}>
                <TargetText text={o.text} />
              </button>
            ))}
          </div>
        </>
      )}
      {screen.kind === 'card' && (
        <>
          {screen.line && <Speaker cast={CAST[SCAN_SKILL[state.agenda[state.cursor] as ScanCapability]]} line={screen.line} slow={false} />}
          <div className="checkpoint-shown city-card fade-in">
            <span className="checkpoint-support-icon" aria-hidden>💡</span>
            <p className="city-meaning-text" dir="auto">{L(screen.meaning)}</p>
          </div>
          <div className="action-zone"><button className="btn-primary" onClick={next}>{t('continue')}</button></div>
        </>
      )}
      {screen.kind === 'reveal' && (
        <>
          <div className="checkpoint-shown city-reveal fade-in">
            <span className="checkpoint-support-icon" aria-hidden>💡</span>
            {screen.task.kind === 'say' ? <p className="drill-phrase"><TargetText text={screen.answer} /></p> : <p className="drill-phrase" aria-hidden>{screen.answer}</p>}
            <p className="drill-meaning" dir="auto">{L(screen.meaning)}</p>
            {screen.task.kind === 'say' && <button className="btn-ghost checkpoint-replay" onClick={() => void speakL(screen.answer, 0.9)} aria-label={t('replayAudio')}>🔊</button>}
          </div>
          <div className="action-zone"><button className="btn-primary" onClick={next}>{t('continue')}</button></div>
        </>
      )}
      {screen.kind === 'stop-end' && (
        <>
          <Speaker cast={STOP_CAST[screen.stop.id]} line={screen.stop.closing} slow={false} />
          <p className="checkpoint-stamp pop-in">{screen.stop.icon} {L(screen.stop.label)} ✓</p>
          <div className="action-zone"><button className="btn-primary" onClick={next}>{t('continue')}</button></div>
        </>
      )}
      {screen.kind === 'ready' && (
        <>
          <div className="checkpoint-complete city-ready pop-in">
            <h2>{L(plan.copy.readyTitle)}</h2>
            <p>{L(plan.copy.readyBody)}</p>
            <ul className="city-capabilities">
              {plan.capabilities.map((c) => {
                const outcome = screen.report.capabilities.find((x) => x.id === c.id)!.outcome;
                return (
                  <li key={c.id} data-capability={c.id} data-outcome={outcome}>
                    <span><span aria-hidden>{c.icon}</span> {L(c.label)}</span>
                    <span className="city-outcome">{outcome === 'practice' ? '↻' : '✓'}{outcome !== 'ready' && <small> {L(outcome === 'fixed' ? plan.copy.fixed : plan.copy.practice)}</small>}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="action-zone"><button className="btn-primary" onClick={() => { tap(); onDone(); }}>{t('continue')}</button></div>
        </>
      )}
    </div>
  );
}

/** 🗺️ 🚉 → 🧭 → 🍝 → 💬 → ✅ — each finished stop ticks ✓. It names the stops, never what will be said. */
function CityRoute({ plan, state }: { plan: CityPlan; state: CityState }) {
  return (
    <ol className="city-route" aria-label={t('journeySteps')}>
      {routeProgress(plan, state).map((p) => {
        const s = plan.stops.find((x) => x.id === p.id)!;
        return (
          <li key={p.id} className={`is-${p.state}`} data-stop={p.id} aria-current={p.state === 'current' ? 'step' : undefined}>
            <span aria-hidden>{s.icon}</span><span className="city-route-label">{L(s.label)}</span>{p.state === 'done' && <span className="city-tick"> ✓</span>}
          </li>
        );
      })}
      <li className={state.phase === 'ready' ? 'is-done' : 'is-next'} data-stop="ready"><span aria-hidden>✅</span></li>
    </ol>
  );
}

/** The learner's own situation — what they ordered, where they are going. Never the other person's words. */
function Facts({ facts }: { facts: CityFact[] }) {
  if (!facts.length) return null;
  return <ul className="city-facts">{facts.map((f, i) => <li key={i}><span aria-hidden>{f.emoji}</span> <span dir="auto">{L(f.text)}</span></li>)}</ul>;
}

/** The other person's line: their figure, the words (never translated before the answer), a replay. */
function Speaker({ cast, line, slow, slowLabel, gloss }: { cast: string | undefined; line: SpokenLine; slow: boolean; slowLabel?: string; gloss?: string }) {
  return (
    <div className="convo-row npc" dir="ltr" data-slow={slow || undefined}>
      <NpcFigure npc={npcFor(cast)} />
      <div className="convo-bubble npc">
        {slow && slowLabel && <span className="city-slow" dir="auto">{slowLabel}</span>}
        {gloss && <span className="city-gloss" dir="auto" data-gloss>{gloss}</span>}
        <div className="convo-text"><TargetText text={line.en} /></div>
        <button className="btn-ghost checkpoint-replay" onClick={() => void speakL(line.en, slow ? 0.72 : 0.9)} aria-label={t('hearAgain')}>🔊</button>
      </div>
    </div>
  );
}
