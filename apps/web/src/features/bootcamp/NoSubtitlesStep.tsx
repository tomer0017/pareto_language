import { useEffect, useState } from 'react';
import { L, t } from '../../shared/i18n/strings.js';
import { speak } from '../../shared/audio/tts.js';
import { useAppStore } from '../../shared/stores/appStore.js';
import { feedbackWrong } from '../../shared/ui/feedbackCue.js';
import { success, tap } from '../../shared/ui/haptics.js';
import { softChime } from '../../shared/audio/sfx.js';
import { TargetText } from '../foundation/TappableText.js';
import { useBootcampStore } from './bootcampStore.js';
import { AudioBubble, NpcFigure, YouLine } from './ConvoScene.js';
import { npcFor } from './npcCast.js';
import { nsProgress, nsScreen, nsSpeech, proceed, replayOf, respond, startNoSubtitles, type NoSubtitlesPlan, type NsArt, type NsState } from './noSubtitles.js';
import type { StepOf } from './practiceEngines.js';

/**
 * Mission 28 — NO SUBTITLES on screen. Everything shown comes from `nsScreen` (pure) and every answer goes through
 * `respond` / `proceed`. The other person is a figure and a sound: the bubble is a replay button with a waveform and no
 * words — no transcript, no translation, no gloss, no companion paraphrase, and no accessible name that repeats the line.
 * Their line plays the moment it appears and the answers are already on screen; answering speaks the learner's line,
 * which cancels whatever was playing (`speak` never overlaps). A second miss opens a one-line rescue transcript; the next
 * line closes it. No score, no percentage, no timer.
 */

const speakL = (text: string, rate: number): ReturnType<typeof speak> => speak(text, useAppStore.getState().learningLang, rate);
/** After the learner's own line has been said, the conversation goes on by itself; this is the longest it waits. */
const SAID_FALLBACK_MS = 6000;
/** A picture's public path, resolved against the deploy base (dev `/`, Pages sub-path, PWA). */
const publicAsset = (path: string): string => `${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

export function NoSubtitlesStep({ step, onDone }: { step: StepOf<'noSubtitles'>; onDone: () => void }) {
  const recordDrill = useBootcampStore((s) => s.recordDrill);
  const addReceipt = useBootcampStore((s) => s.addReceipt);
  const [state, setState] = useState<NsState>(startNoSubtitles);
  return (
    <NoSubtitlesView
      plan={step.plan} state={state} onChange={setState}
      onAnswer={(itemId, ok) => recordDrill(itemId, 'simulator', ok ? 'pass' : 'fail')}
      onDone={() => { addReceipt(`${L(step.plan.copy.resultTitle)} — ${L(step.plan.copy.resultBody)}`); onDone(); }}
    />
  );
}

/** The performance for a given state — pure presentation: every change goes out through `onChange`. */
export function NoSubtitlesView({ plan, state, onChange, onAnswer, onDone }: {
  plan: NoSubtitlesPlan; state: NsState; onChange: (next: NsState) => void; onAnswer?: (itemId: string, ok: boolean) => void; onDone: () => void;
}) {
  const screen = nsScreen(plan, state);
  const speechKey = `${state.phase}.${state.cursor}.${state.beat}.${state.misses}`;
  useEffect(() => {
    const line = nsSpeech(screen);
    if (!line) return;
    const said = speakL(line.text, line.rate); // never awaited by the screen: the answers are already there
    if (screen.kind !== 'said') return;
    // The learner's own line: once it has been said, the other person answers.
    let live = true;
    let moved = false;
    const go = (): void => { if (live && !moved) { moved = true; onChange(proceed(plan, state)); } };
    void said.then((r) => { if (r !== 'interrupted') setTimeout(go, 350); });
    const fallback = setTimeout(go, SAID_FALLBACK_MS);
    return () => { live = false; clearTimeout(fallback); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speechKey]);

  const replay = (): void => { const line = replayOf(screen); if (line) void speakL(line.text, line.rate); };
  const next = (): void => { tap(); onChange(proceed(plan, state)); };

  return (
    <div className="pcanvas ns-performance" data-engine="no-subtitles" data-subtitles="off" data-phase={state.phase} data-beat={state.beat} data-misses={state.misses}
      data-turn={screen.kind === 'ask' || screen.kind === 'said' ? screen.turn.id : undefined}>
      <NsRoute plan={plan} state={state} />
      {(screen.kind === 'ask' || screen.kind === 'said') && (
        <>
          {screen.mix && <p className="city-phase" data-phase="mix">{L(plan.copy.mix)}</p>}
          <SceneArt art={screen.mix ? plan.mixArt : screen.scene.art} />
          {/* A scene transition ("Later…"): shown in the app language, never spoken. */}
          {screen.turn.cue && <p className="faint small convo-cue ns-cue" dir="auto" data-cue>{L(screen.turn.cue)}</p>}
          <Speaker cast={screen.scene.cast} slowLabel={screen.kind === 'ask' && screen.slow ? L(plan.copy.slow) : undefined} onReplay={screen.kind === 'ask' ? replay : undefined} />
          {screen.kind === 'ask' && screen.rescue && (
            <div className="ns-rescue fade-in" data-rescue>
              <span className="ns-rescue-label" dir="auto">{L(plan.copy.rescue)}</span>
              <p className="ns-rescue-line"><TargetText text={screen.rescue} /></p>
            </div>
          )}
          {screen.kind === 'said' && <YouLine><TargetText text={screen.said.text} /></YouLine>}
          {screen.kind === 'ask' && (
            <div className="action-zone city-options ns-options">
              {screen.options.map((o) => (
                <button key={o.id} className="btn-secondary btn-reply" data-option={o.id} onClick={() => {
                  const right = o.id === screen.turn.correct;
                  tap();
                  if (right) { success(); softChime(); } else feedbackWrong();
                  onAnswer?.(o.itemId, right);
                  onChange(respond(plan, state, o.id));
                }}>
                  <TargetText text={o.text} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {screen.kind === 'scene-end' && (
        <>
          <SceneArt art={screen.scene.art} />
          <Speaker cast={screen.scene.cast} onReplay={replay} />
          <p className="checkpoint-stamp pop-in" data-stamp={screen.scene.id}>{screen.scene.icon} {L(screen.scene.label)} ✓</p>
          <div className="action-zone"><button className="btn-primary" onClick={next}>{t('continue')}</button></div>
        </>
      )}
      {screen.kind === 'result' && (
        <>
          <div className="checkpoint-complete ns-result pop-in">
            <h2>{L(plan.copy.resultTitle)}</h2>
            <p>{L(plan.copy.resultBody)}</p>
            <ul className="city-capabilities">
              {screen.scenes.map((s) => (
                <li key={s.id} data-understood={s.id}>
                  <span><span aria-hidden>{s.icon}</span> {L(s.understood)}</span>
                  <span className="city-outcome">✓</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="action-zone"><button className="btn-primary" onClick={() => { tap(); onDone(); }}>{t('continue')}</button></div>
        </>
      )}
    </div>
  );
}

/** 🚉 → 🍽️ → 🌇 → 🎧 → ✅ — each stage done, current or next. Never a number. */
function NsRoute({ plan, state }: { plan: NoSubtitlesPlan; state: NsState }) {
  const icon = (id: string): { icon: string; label?: string } => {
    const s = plan.scenes.find((x) => x.id === id);
    return s ? { icon: s.icon, label: L(s.label) } : id === 'mix' ? { icon: '🎧', label: L(plan.copy.mixStage) } : { icon: '✅' };
  };
  return (
    <ol className="city-route ns-route" aria-label={t('journeySteps')}>
      {nsProgress(plan, state).map((p) => {
        const { icon: i, label } = icon(p.id);
        return (
          <li key={p.id} className={`is-${p.state}`} data-stop={p.id} aria-current={p.state === 'current' ? 'step' : undefined}>
            <span aria-hidden>{i}</span>{label && <span className="city-route-label">{label}</span>}{p.state === 'done' && p.id !== 'result' && <span className="city-tick"> ✓</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Where the learner is — context only, never answer data (a semantic placeholder until the Astra pass). */
function SceneArt({ art }: { art: NsArt }) {
  return art.image ? <img className="ns-scene-art" src={publicAsset(art.image)} alt="" /> : <span className="ns-scene-art" aria-hidden>{art.emoji}</span>;
}

/** The other person: a figure and a sound. The bubble holds no words — only the replay button and its waveform. */
function Speaker({ cast, slowLabel, onReplay }: { cast: string | undefined; slowLabel?: string; onReplay?: () => void }) {
  return (
    <div className="convo-row npc ns-speaker" dir="ltr" data-slow={slowLabel ? true : undefined}>
      <NpcFigure npc={npcFor(cast)} />
      <div className="ns-voice">
        {slowLabel && <span className="city-slow" dir="auto">{slowLabel}</span>}
        {onReplay
          ? <AudioBubble onPlay={onReplay} />
          : <span className="audio-bubble is-still" aria-hidden><span>🔊</span><span className="audio-wave"><i /><i /><i /><i /><i /></span></span>}
      </div>
    </div>
  );
}
