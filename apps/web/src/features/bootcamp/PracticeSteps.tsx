import { HotelStaySummary } from './HotelStaySummary.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { L, t } from '../../shared/i18n/strings.js';
import { speak } from '../../shared/audio/tts.js';
import { useAppStore } from '../../shared/stores/appStore.js';
import { AnswerFeedback } from '../../shared/ui/AnswerFeedback.js';
import { buildRespondContext } from '../../shared/ui/answerContext.js';
import { feedbackWrong } from '../../shared/ui/feedbackCue.js';
import { success, tap } from '../../shared/ui/haptics.js';
import { mulberry32, sessionSeed, shuffle } from '../../shared/util/shuffle.js';
import { TargetText } from '../foundation/TappableText.js';
import { useBootcampStore } from './bootcampStore.js';
import { dialogueTr } from './i18n.js';
import { CompanionReaction, CompanionWatch } from '../companion/Companion.js';
import { completeChime, matchChime, placeTick, softChime } from '../../shared/audio/sfx.js';
import { AudioBubble, NpcFigure, useNpc } from './ConvoScene.js';
import {
  builderHint, builderPool, builderSentence, builderSolved, customizeResult, fillFrame, frameParts, isHelpToolId, matchAnswerOrder, matchRecord, matchSpeaks, matchTap, newMatch,
  quickReplyLabel, quickReplyPrompt, spokenRate, type MatchSide, type StepOf,
} from './practiceEngines.js';
import type { BootcampItem, MapCell } from './types.js';

/**
 * The active-practice engines. Each is a generic, data-driven step: the mission supplies
 * rounds, the engine supplies the interaction. They share one rhythm — hear (or read a cue) → act →
 * see what it was → next — and READY's rule that a wrong answer teaches and never traps: "Try
 * again" and "Continue" are always both there. No translation is shown before the learner acts.
 *
 * Each engine has its OWN look on an open canvas (no shared white card): a conversation, a board, a
 * map, a sentence being put together. What is asked and what is accepted is unchanged.
 */

/** A right answer inside a game: a light buzz and a quiet chime (speech usually follows). */
const good = (): void => { success(); softChime(); };
/** A tile picture's public path, resolved against the deploy base (dev `/`, Pages sub-path, PWA). */
const publicAsset = (path: string): string => `${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

/** The top of a game: what to do, how far along — and, where it helps, the buddy watching. */
function GameHead({ label, i, n, children }: { label: string; i: number; n: number; children?: React.ReactNode }) {
  return (
    <div className="pc-head">
      <span className="pc-head-text">
        <p className="drill-label"><HotelStaySummary text={label} /></p>
        <Progress i={i} n={n} />
      </span>
      {children}
    </div>
  );
}

const speakL = (text: string, rate?: number): ReturnType<typeof speak> => speak(text, useAppStore.getState().learningLang, rate);

/** "2 of 5" under a step title. */
function Progress({ i, n }: { i: number; n: number }) {
  return n > 1 ? <p className="faint small">{t('roundOf', { i: i + 1, n })}</p> : null;
}

/* ── Quick Reply ─────────────────────────────────────────────────────────────────────────────── */

/** Hear a question (or read a situation) → tap what YOU say. Buttons are target-language lines. */
export function QuickReplyStep({ step, itemsById, onDone }: { step: StepOf<'quickReply'>; itemsById: Map<string, BootcampItem>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [seed] = useState(sessionSeed);
  const shownAt = useRef(0);
  const round = step.rounds[i]!;
  const prompt = quickReplyPrompt(round, itemsById);
  const options = useMemo(() => shuffle(round.options, mulberry32(seed + i)), [round, seed, i]);
  const npc = useNpc();
  const situationText = round.situation ? L(round.situation).replace(round.situationImage ? /^[🥛🥜🧅🌱🏄🏃🤿]\s*/u : /$^/, '') : undefined;

  // A speed challenge is the same game at natural pace; the replay is slower, as on the board and map.
  // A line with its own pace (the fast first answer, the slowed repeat) is said at that pace.
  const rate = spokenRate(prompt.spoken, step.challenge);
  useEffect(() => {
    shownAt.current = Date.now();
    if (prompt.spoken) void speakL(prompt.spoken.en, rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const next = (): void => {
    setPicked(null);
    if (i + 1 >= step.rounds.length) onDone();
    else setI(i + 1);
  };

  if (picked !== null) {
    const chosen = round.options.find((o) => o.itemId === picked)!;
    const fit = chosen.correct ? chosen : round.options.find((o) => o.correct)!;
    const fitItem = itemsById.get(fit.itemId)!;
    const fitText = quickReplyLabel(fit, itemsById);
    const ctx = buildRespondContext({
      promptText: prompt.spoken?.en ?? situationText,
      promptTranslation: prompt.spoken ? dialogueTr(prompt.spoken) : undefined,
      onReplayPrompt: prompt.spoken ? () => void speakL(prompt.spoken!.en) : undefined,
      chosen: chosen.correct ? undefined : quickReplyLabel(chosen, itemsById),
      chosenTranslation: chosen.correct ? undefined : L(itemsById.get(chosen.itemId)!.meaning),
      expectedText: fitText, expectedTranslation: L(fitItem.meaning), onReplayExpected: () => void speakL(fitText),
      why: fitItem.tip ? L(fitItem.tip) : t('meansMapping', { en: fitItem.text, meaning: L(fitItem.meaning) }),
    });
    // Choosing a conversation-help tool where it is accepted is a win of its own — the companion says so.
    const kind = !chosen.correct ? 'encouraging' : isHelpToolId(chosen.itemId) ? 'recovery' : 'correct';
    return (
      <AnswerFeedback ok={chosen.correct} ctx={ctx} onRetry={chosen.correct ? undefined : () => setPicked(null)} onContinue={next}
        aside={<CompanionReaction kind={kind} text={kind === 'correct' ? false : undefined} size={88} />} />
    );
  }

  return (
    <>
      {/* A conversation: someone speaks to you (you HEAR it — the bubble plays it), you answer. */}
      <div className="pcanvas" data-engine="quickReply">
        <GameHead label={step.challenge ? `⚡ ${t('speedHeadsUp')}` : step.label ? L(step.label) : t(round.situation ? 'quickReplySituation' : 'quickReplyTitle')} i={i} n={step.rounds.length} />
        {round.situation ? (
          <>
            {round.situationImage && <img className="situation-image" src={publicAsset(round.situationImage)} alt="" />}
            <p className="scene-note">{situationText}</p>
          </>
        ) : (
          <div className="convo-row npc" dir="ltr" key={i}>
            <NpcFigure npc={npc} />
            {prompt.spoken && <AudioBubble onPlay={() => void speakL(prompt.spoken!.en, step.challenge ? 0.85 : undefined)} />}
          </div>
        )}
        {/* The line's function, as a chip — never spoken, never a gate (`QuickReplyRound.note`). */}
        {round.note && <p className="line-gloss-row"><span className="line-gloss" dir="auto" data-gloss>{L(round.note)}</span></p>}
        <div className="convo-aside"><CompanionWatch mood="listening" /></div>
      </div>
      <div className="action-zone">
        {options.map((o) => (
          <button key={o.itemId} className="btn-secondary btn-reply" onClick={() => {
            tap();
            if (o.correct) good(); else feedbackWrong();
            const scored = o.correct ? o.itemId : round.options.find((x) => x.correct)!.itemId;
            bc.recordDrill(scored, 'simulator', o.correct ? 'pass' : 'fail', Date.now() - shownAt.current);
            setPicked(o.itemId);
            if (o.correct) void speakL(quickReplyLabel(o, itemsById), 0.92);
          }}>
            <TargetText text={quickReplyLabel(o, itemsById)} />
          </button>
        ))}
      </div>
    </>
  );
}

/* ── shared result strip for the board engines ───────────────────────────────────────────────── */

function Heard({ ok, text, gloss, onReplay, quiet }: { ok: boolean; text: string; gloss: string; onReplay: () => void; quiet?: boolean }) {
  return (
    <div className={`fade-in${quiet ? ' heard-quiet' : ''}`} style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
      {quiet
        // Quiet: the line is the point — a small ✓ / ✕ above it, nothing else competing.
        ? <span className={`feedback-head ${ok ? 'ok' : 'bad'}`}>{ok ? '✓' : `✕ ${t('wrongHeader')}`}</span>
        : <div className="feedback-top"><CompanionReaction kind={ok ? 'correct' : 'encouraging'} text={ok ? false : undefined} size={76} /><span className={`feedback-head ${ok ? 'ok' : 'bad'}`}>{ok ? `✓ ${t('correctHeader')}` : t('wrongHeader')}</span></div>}
      <p className="drill-phrase" style={{ fontSize: '1.15rem' }}><TargetText text={text} /></p>
      <p className="drill-meaning" style={{ fontSize: '0.95rem' }}>{gloss}</p>
      <button className="btn-ghost" style={{ minHeight: 36, padding: '4px 10px' }} onClick={onReplay} aria-label={t('replayAudio')}>🔊</button>
    </div>
  );
}

function ResultActions({ ok, last, onRetry, onNext, quiet }: { ok: boolean; last: boolean; onRetry: () => void; onNext: () => void; quiet?: boolean }) {
  // Quiet: one action — Continue when right, Retry when wrong.
  if (quiet) return <div className="action-zone">{ok ? <button className="btn-primary" onClick={onNext}>{t('continue')}</button> : <button className="btn-primary" onClick={onRetry}>{t('tryAgain')}</button>}</div>;
  return (
    <div className="action-zone">
      {!ok && <button className="btn-secondary" onClick={onRetry}>{t('tryAgain')}</button>}
      <button className="btn-primary" onClick={onNext}>{last || !ok ? t('continue') : t('nextBtn')}</button>
    </div>
  );
}

/* ── Visual Match ────────────────────────────────────────────────────────────────────────────── */

/** Hear it → tap the tile that shows it. One 3×3 board, shuffled once, reused across the rounds. */
export function VisualMatchStep({ step, onDone }: { step: StepOf<'visualMatch'>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [tiles] = useState(() => (step.ordered ? step.tiles : shuffle(step.tiles, mulberry32(sessionSeed()))));
  const shownAt = useRef(0);
  const round = step.rounds[i]!;
  // A round may show only some tiles: the meaning and its own contrast. One tile = a teaching round.
  const shown = round.show ? tiles.filter((x) => round.show!.includes(x.id)) : tiles;
  const grid = shown.length === 1 ? 'is-one' : shown.length === 2 || shown.length === 4 ? 'is-two' : '';
  const rate = spokenRate(round.audio, step.challenge);
  // After a pick: the answer's own line when the round gives one (the question was asked; this is the reply).
  const said = round.reinforce ?? round.audio;
  const play = (): void => void speakL(round.audio.en, rate);

  useEffect(() => {
    shownAt.current = Date.now();
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const ok = picked === round.correct;
  const last = i + 1 >= step.rounds.length;
  return (
    <>
      {/* Sound → board, nothing in between: the bubble is the price being said, the tiles are the answer. */}
      <div className="pcanvas" data-engine="visualMatch">
        <GameHead label={step.challenge ? `⚡ ${t('speedHeadsUp')}` : step.label ? L(step.label) : t('visualMatchTitle')} i={i} n={step.rounds.length}>
          <AudioBubble onPlay={() => void speakL(round.audio.en, step.challenge ? 0.85 : undefined)} />
        </GameHead>
        {/* What the round is about (never an answer — the tiles are the answers). */}
        {round.picture && <div className="pmatch-picture" aria-hidden>
          {round.picture.image ? <img className="situation-image" src={publicAsset(round.picture.image)} alt="" draggable={false} decoding="async" /> : <span className="pmatch-picture-emoji">{round.picture.emoji}</span>}
        </div>}
        <div className={`pgrid${grid ? ` ${grid}` : ''}${step.ordered ? ' is-ordered' : ''}${step.quiet ? ' is-quiet' : ''}`} dir={step.ordered ? 'ltr' : undefined}>
          {shown.map((tile) => (
            <button
              key={tile.id}
              className={`ptile ${tile.image ? 'has-image' : ''} ${picked !== null && tile.id === round.correct ? 'is-ok' : ''} ${picked === tile.id && !ok ? 'is-bad' : ''}`}
              disabled={picked !== null}
              aria-label={tile.label ? undefined : tile.alt}
              aria-current={tile.current ? 'step' : undefined}
              onClick={() => {
                tap();
                const right = tile.id === round.correct;
                if (right) good(); else feedbackWrong();
                if (round.itemId) bc.recordDrill(round.itemId, 'numberSprint', right ? 'pass' : 'fail', Date.now() - shownAt.current);
                setPicked(tile.id);
                if (round.reinforce) void speakL(round.reinforce.en, 0.92);
              }}
            >
              {tile.image && <img className="ptile-img" src={publicAsset(tile.image)} alt="" draggable={false} decoding="async" />}
              {tile.emoji && <span className="ptile-emoji" aria-hidden style={tile.scale ? { fontSize: `${1.7 * tile.scale}rem` } : undefined}>{tile.emoji}</span>}
              {tile.label && <span dir="ltr" className={tile.label.includes('\n') ? 'ptile-lines' : undefined}>{tile.label}</span>}
              {tile.caption && <span className="ptile-cap">{L(tile.caption)}</span>}
            </button>
          ))}
        </div>
        {picked !== null && <Heard ok={ok} quiet={step.quiet} text={said.en} gloss={dialogueTr(said)} onReplay={() => void speakL(said.en)} />}
      </div>
      {picked === null ? null : (
        <ResultActions ok={ok} last={last} quiet={step.quiet} onRetry={() => { setPicked(null); play(); }} onNext={() => { setPicked(null); if (last) onDone(); else setI(i + 1); }} />
      )}
    </>
  );
}

/* ── Customize ───────────────────────────────────────────────────────────────────────────────── */

/** Hear the order → set each add-in ✓ or ✕ → check. "Milk, no sugar." is understood by DOING it:
 *  the cup fills with what was asked for, and "no" is a choice of its own, not a default. */
export function CustomizeStep({ step, onDone }: { step: StepOf<'customize'>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<Record<string, boolean | undefined>>({});
  const [checked, setChecked] = useState(false);
  const shownAt = useRef(0);
  const round = step.rounds[i]!;
  const ids = step.options.map((o) => o.id);
  const result = customizeResult(picks, ids, round.on);
  const ok = result === 'right';
  const last = i + 1 >= step.rounds.length;
  const play = (rate?: number): void => void speakL(round.audio.en, rate);

  useEffect(() => {
    shownAt.current = Date.now();
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const set = (id: string, value: boolean): void => { if (checked) return; placeTick(); setPicks((p) => ({ ...p, [id]: value })); };
  const reset = (): void => { setPicks({}); setChecked(false); };
  return (
    <>
      <div className="pcanvas" data-engine="customize">
        <GameHead label={step.label ? L(step.label) : t('customizeTitle')} i={i} n={step.rounds.length}>
          <AudioBubble onPlay={() => play(0.85)} />
        </GameHead>
        {/* The cup: what is being made, and every add-in set to ✓ so far. */}
        <div className="pcup" aria-hidden>
          {step.base.startsWith('images/')
            ? <img className="pcup-img" src={publicAsset(step.base)} alt="" draggable={false} decoding="async" />
            : <span className="pcup-base">{step.base}</span>}
          {step.options.filter((o) => picks[o.id]).map((o) => <span key={o.id} className="pcup-add">+{o.image ? <img src={publicAsset(o.image)} alt="" style={{ width: 48, height: 27, objectFit: 'contain' }} /> : o.emoji}</span>)}
        </div>
        <div className="pcust">
          {step.options.map((o) => {
            const want = round.on.includes(o.id);
            const mark = checked ? (picks[o.id] === want ? 'is-ok' : 'is-bad') : '';
            return (
              <div key={o.id} className={`pcust-row ${mark}`}>
                <span className="pcust-name"><span className="pcust-emoji" aria-hidden>{o.image ? <img src={publicAsset(o.image)} alt="" style={{ width: 64, height: 36, objectFit: 'contain' }} /> : o.emoji}</span>{L(o.label)}</span>
                <button className={`pcust-btn is-yes ${picks[o.id] === true ? 'is-on' : ''}`} aria-pressed={picks[o.id] === true} disabled={checked} aria-label={`${L(o.label)} ✓`} onClick={() => set(o.id, true)}>✓</button>
                <button className={`pcust-btn is-no ${picks[o.id] === false ? 'is-on' : ''}`} aria-pressed={picks[o.id] === false} disabled={checked} aria-label={`${L(o.label)} ✕`} onClick={() => set(o.id, false)}>✕</button>
              </div>
            );
          })}
        </div>
        {checked && <Heard ok={ok} text={round.audio.en} gloss={dialogueTr(round.audio)} onReplay={() => play()} />}
      </div>
      {!checked ? (
        <div className="action-zone">
          <button
            className="btn-primary"
            disabled={result === 'unset'}
            onClick={() => {
              tap();
              if (ok) good(); else feedbackWrong();
              if (round.itemId) bc.recordDrill(round.itemId, 'listen', ok ? 'pass' : 'fail', Date.now() - shownAt.current);
              setChecked(true);
            }}
          >{t('customizeCheck')}</button>
        </div>
      ) : (
        <ResultActions ok={ok} last={last} onRetry={() => { reset(); play(); }} onNext={() => { reset(); if (last) onDone(); else setI(i + 1); }} />
      )}
    </>
  );
}

/* ── Swap It ─────────────────────────────────────────────────────────────────────────────────── */

/** One frame, several endings: pick the ending that says what the cue shows. The completed sentence
 *  is then spoken and glossed — also for a "wrong" pick, which is still a real sentence. */
export function SwapStep({ step, onDone }: { step: StepOf<'swap'>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [seed] = useState(sessionSeed);
  const shownAt = useRef(0);
  const round = step.rounds[i]!;
  const options = useMemo(() => shuffle(round.options, mulberry32(seed + i)), [round, seed, i]);
  const [before, after] = frameParts(round.frame);
  const chosen = round.options.find((o) => o.slot === picked);
  const last = i + 1 >= step.rounds.length;

  useEffect(() => {
    shownAt.current = Date.now();
  }, [i]);

  return (
    <>
      {/* One sentence with a gap, and the pieces that can go in it — you are changing a sentence,
          not answering a multiple-choice question. */}
      <div className="pcanvas" data-engine="swap">
        <GameHead label={step.label ? L(step.label) : t('swapTitle')} i={i} n={step.rounds.length} />
        <p className="pswap-cue"><span aria-hidden>{round.cue.emoji}</span> {L(round.cue.text)}</p>
        <p className="pframe">
          {before}<span className={`pslot ${chosen ? 'is-filled' : ''}`} key={chosen?.slot ?? 'empty'}>{chosen ? chosen.slot : ' '}</span>{after}
        </p>
        {!chosen && (
          <div className="pswap-pieces" dir="ltr">
            {options.map((o) => (
              <button key={o.slot} className="pchip" onClick={() => {
                tap();
                if (o.correct) good(); else feedbackWrong();
                if (round.itemId) bc.recordDrill(round.itemId, 'flashRecall', o.correct ? 'pass' : 'fail', Date.now() - shownAt.current);
                setPicked(o.slot);
                void speakL(fillFrame(round.frame, o.slot), 0.92);
              }}>
                <TargetText text={o.slot} />
              </button>
            ))}
          </div>
        )}
        {chosen && (
          <Heard ok={chosen.correct} text={fillFrame(round.frame, chosen.slot)} gloss={L(chosen.meaning)} onReplay={() => void speakL(fillFrame(round.frame, chosen.slot))} />
        )}
      </div>
      {!chosen ? null : (
        <ResultActions ok={chosen.correct} last={last} onRetry={() => setPicked(null)} onNext={() => { setPicked(null); if (last) onDone(); else setI(i + 1); }} />
      )}
    </>
  );
}

/* ── Mini Map ────────────────────────────────────────────────────────────────────────────────── */

const GRID: readonly (readonly [0 | 1 | 2, 0 | 1 | 2])[] = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];

/** Hear a direction → act on it: tap the way to go, or the spot it describes. */
export function MiniMapStep({ step, onDone }: { step: StepOf<'miniMap'>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const shownAt = useRef(0);
  const round = step.rounds[i]!;
  const rate = spokenRate(round.audio, step.challenge);
  const play = (): void => void speakL(round.audio.en, rate);
  const said = round.reinforce ?? round.audio;
  const at = (row: number, col: number): MapCell | undefined => round.cells.find((c) => c.row === row && c.col === col);

  useEffect(() => {
    shownAt.current = Date.now();
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const ok = picked === round.correct;
  const last = i + 1 >= step.rounds.length;
  return (
    <>
      {/* The map is the screen. The buddy listens to the direction with you. */}
      <div className="pcanvas" data-engine="miniMap">
        <GameHead label={step.challenge ? `⚡ ${t('speedHeadsUp')}` : step.label ? L(step.label) : t('miniMapTitle')} i={i} n={step.rounds.length}>
          <AudioBubble onPlay={() => void speakL(round.audio.en, step.challenge ? 0.85 : undefined)} />
          <CompanionWatch mood="listening" size={48} />
        </GameHead>
        {/* The map is a picture, not text: it keeps one orientation in Hebrew and English alike. */}
        {/* After a pick, the answer's area (its zone) is drawn out: WHY it is the answer, not just which. */}
        <div className={`pgrid pmap${step.presentation ? ` ${step.presentation}` : ''}${step.quiet ? ' is-quiet' : ''}${picked !== null ? ' is-explain' : ''}`} dir="ltr" data-answer-zone={round.cells.find((c) => c.id === round.correct)?.zone}>
          {(step.presentation === 'hotel-lobby' || step.presentation === 'shopping-store') && step.scene && <img className={step.presentation === 'shopping-store' ? 'shopping-store-scene' : 'hotel-lobby-scene'} src={publicAsset(ok && step.revealImage ? step.revealImage : step.scene)} alt="" draggable={false} />}
          {GRID.map(([row, col]) => {
            const cell = at(row, col);
            const inner = cell && (
              <>
                {step.presentation === 'shopping-store' ? null : step.presentation === 'hotel-lobby' ? (cell.tappable && <span className="hotel-direction-arrow" aria-hidden>{cell.zone === 'left' ? '←' : cell.zone === 'right' ? '→' : '↑'}</span>) : cell.image ? <img className="ptile-img" src={publicAsset(cell.image)} alt="" draggable={false} decoding="async" /> : cell.emoji && <span className="ptile-emoji" aria-hidden>{cell.emoji}</span>}
                {(cell.label || cell.symbol) && <span className="ptile-label">{cell.label ?? cell.symbol}</span>}
              </>
            );
            if (!cell) return <span key={`${row}${col}`} className="ptile is-road" aria-hidden />;
            if (!cell.tappable) return <span key={cell.id} className={`ptile is-static${cell.image || cell.emoji || cell.symbol ? '' : ' is-road'}`} data-zone={cell.zone} data-role={cell.id}>{inner}</span>;
            return (
              <button
                key={cell.id}
                className={`ptile ${cell.image ? 'has-image' : ''} ${picked !== null && cell.id === round.correct ? 'is-ok' : ''} ${picked === cell.id && !ok ? 'is-bad' : ''}`}
                data-zone={cell.zone}
                disabled={picked !== null}
                aria-label={cell.id}
                onClick={() => {
                  tap();
                  const right = cell.id === round.correct;
                  if (right) good(); else feedbackWrong();
                  if (round.itemId) bc.recordDrill(round.itemId, 'listen', right ? 'pass' : 'fail', Date.now() - shownAt.current);
                  setPicked(cell.id);
                  if (round.reinforce) void speakL(round.reinforce.en, 0.92);
                }}
              >
                {inner}
              </button>
            );
          })}
        </div>
        {picked !== null && <Heard ok={ok} quiet={step.quiet} text={said.en} gloss={dialogueTr(said)} onReplay={() => void speakL(said.en)} />}
      </div>
      {picked === null ? null : (
        <ResultActions ok={ok} last={last} quiet={step.quiet} onRetry={() => { setPicked(null); play(); }} onNext={() => { setPicked(null); if (last) onDone(); else setI(i + 1); }} />
      )}
    </>
  );
}

/* ── Match Pairs ─────────────────────────────────────────────────────────────────────────────── */

/**
 * Connect each question you HEAR to the line you SAY. Two groups of tiles: tap one, then its
 * partner (either order). A right pair locks under a shared number; a wrong one shakes and lets go.
 * The board is laid out left-to-right in every app language — it shows target-language sentences.
 */
export function MatchPairsStep({ step, itemsById, onDone }: { step: StepOf<'matchPairs'>; itemsById: Map<string, BootcampItem>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [state, setState] = useState(newMatch);
  const [miss, setMiss] = useState<{ side: MatchSide; pair: number } | null>(null);
  const [answerOrder] = useState(() => matchAnswerOrder(step.pairs.length, sessionSeed()));
  const complete = state.matched.length >= step.pairs.length;
  const promptText = (i: number): string => itemsById.get(step.pairs[i]!.promptItemId)?.text ?? '';
  /** What a matched pair SAYS: the sentence. What its answer tile SHOWS may be a number or an icon. */
  const answerText = (i: number): string => step.pairs[i]!.answerText ?? itemsById.get(step.pairs[i]!.answerItemId)?.text ?? '';
  const answerShown = (i: number): React.ReactNode => {
    const p = step.pairs[i]!;
    if (!p.answerLabel) return p.answerImage ? <span className="pmatch-supported"><img className="pmatch-img is-support" src={publicAsset(p.answerImage)} alt="" draggable={false} decoding="async" /><span><TargetText text={answerText(i)} /></span></span> : answerText(i);
    const gloss = p.answerGloss ? L(p.answerGloss) : '';
    return p.answerImage
      ? <><img className="pmatch-img" src={publicAsset(p.answerImage)} alt="" draggable={false} decoding="async" />{gloss}</>
      : `${p.answerLabel}${gloss ? ` ${gloss}` : ''}`;
  };

  const onTap = (side: MatchSide, pair: number): void => {
    tap();
    const result = matchTap(step.pairs.length, state, side, pair);
    const record = matchRecord(step.pairs, result);
    if (record) bc.recordDrill(record.itemId, 'simulator', record.outcome);
    if (result.outcome === 'matched') { success(); if (result.complete) completeChime(); else matchChime(); }
    if (result.outcome === 'missed') { feedbackWrong(); setMiss({ side, pair }); setTimeout(() => setMiss(null), 450); }
    const heard = matchSpeaks(result, side);
    if (heard === 'answer') void speakL(answerText(pair), 0.92);
    if (heard === 'prompt') void speakL(promptText(pair));
    setState(result.state);
  };

  const tile = (side: MatchSide, pair: number) => {
    const order = state.matched.indexOf(pair);
    const matched = order !== -1;
    const picked = state.picked?.side === side && state.picked.pair === pair;
    const missed = miss?.side === side && miss.pair === pair;
    return (
      <button
        key={`${side}-${pair}`}
        className={`pmatch-tile ${picked ? 'is-picked' : ''} ${matched ? 'is-matched' : ''} ${missed ? 'is-miss' : ''}`}
        disabled={matched}
        aria-pressed={picked}
        onClick={() => onTap(side, pair)}
      >
        <span className="pmatch-mark" aria-hidden>{matched ? order + 1 : missed ? '✕' : picked ? '●' : side === 'prompt' ? '👂' : '🗣️'}</span>
        <span dir={side === 'answer' && step.pairs[pair]!.answerGloss ? 'auto' : 'ltr'}>{side === 'answer' && (step.pairs[pair]!.answerLabel || step.pairs[pair]!.answerImage) ? answerShown(pair) : <TargetText text={side === 'prompt' ? promptText(pair) : answerText(pair)} />}</span>
      </button>
    );
  };

  return (
    <>
      {/* A small game board, not a form: two rows of tiles that click together. */}
      <div className="pcanvas" data-engine="matchPairs">
        <GameHead label={step.label ? L(step.label) : t('matchTitle')} i={0} n={1} />
        <div className="pmatch" dir="ltr">
          {step.pairs.map((_, i) => tile('prompt', i))}
          <span className="pmatch-sep" aria-hidden />
          {answerOrder.map((i) => tile('answer', i))}
        </div>
        {complete && <CompanionReaction kind="correct" size={88} />}
      </div>
      {complete && (
        <div className="action-zone">
          <button className="btn-primary" onClick={onDone}>{t('continue')}</button>
        </div>
      )}
    </>
  );
}

/* ── Sentence Builder ────────────────────────────────────────────────────────────────────────── */

/**
 * Rebuild a sentence the mission already taught. Its meaning is the cue; the chunks are tapped into
 * place (tap a placed chunk to take it back). Check appears once every chunk is used. A miss keeps
 * the learner in control: nothing is revealed, a hint is offered after one miss, and after two the
 * learner may simply continue. The chunks are the language's own, authored — never generated.
 */
export function SentenceBuilderStep({ step, itemsById, onDone }: { step: StepOf<'sentenceBuilder'>; itemsById: Map<string, BootcampItem>; onDone: () => void }) {
  const bc = useBootcampStore();
  const [i, setI] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [status, setStatus] = useState<'building' | 'wrong' | 'right' | 'shown'>('building');
  const [misses, setMisses] = useState(0);
  const [seed] = useState(sessionSeed);
  const round = step.rounds[i]!;
  const item = itemsById.get(round.itemId)!;
  const pool = useMemo(() => builderPool(round.chunks, seed + i), [round, seed, i]);
  const sentence = builderSentence(round.chunks);
  const finished = status === 'right' || status === 'shown';
  const last = i + 1 >= step.rounds.length;

  const place = (chunk: number): void => { tap(); placeTick(); setStatus('building'); setPlaced((p) => [...p, chunk]); };
  const takeBack = (at: number): void => { tap(); setStatus('building'); setPlaced((p) => p.filter((_, k) => k !== at)); };
  const check = (): void => {
    const ok = builderSolved(round.chunks, placed);
    bc.recordDrill(item.id, 'flashRecall', ok ? 'pass' : 'fail');
    if (ok) { success(); completeChime(); setStatus('right'); void speakL(sentence, 0.92); }
    else { feedbackWrong(); setStatus('wrong'); setMisses((n) => n + 1); }
  };
  const next = (): void => {
    setPlaced([]); setStatus('building'); setMisses(0);
    if (last) onDone(); else setI(i + 1);
  };

  return (
    <>
      {/* Something you put together with your fingers: the meaning, a rail, and the pieces. */}
      <div className="pcanvas" data-engine="sentenceBuilder">
        <GameHead label={step.label ? L(step.label) : t('builderTitle')} i={i} n={step.rounds.length} />
        <p className="pbuild-cue">{L(item.meaning)}</p>
        <div className={`pbuild-answer ${status === 'right' || status === 'shown' ? 'is-ok' : status === 'wrong' ? 'is-bad' : ''}`} dir="ltr" lang={useAppStore.getState().learningLang} aria-live="polite">
          {status === 'shown'
            ? round.chunks.map((c, k) => <span key={k} className="pchip">{c}</span>)
            : placed.length === 0
              ? <span className="faint small" dir="auto" style={{ margin: '0 auto' }}>{t('builderEmpty')}</span>
              : placed.map((chunk, k) => (
                <button key={`${chunk}-${k}`} className="pchip" disabled={finished} onClick={() => takeBack(k)}>{round.chunks[chunk]}</button>
              ))}
        </div>
        {!finished && (
          <div className="pbuild-pool" dir="ltr">
            {pool.map((chunk) => (
              <button key={chunk} className={`pchip ${placed.includes(chunk) ? 'is-used' : ''}`} disabled={placed.includes(chunk)} aria-hidden={placed.includes(chunk)} onClick={() => place(chunk)}>
                {round.chunks[chunk]}
              </button>
            ))}
          </div>
        )}
        {status === 'wrong' && <div className="feedback-top"><CompanionReaction kind="encouraging" text={false} size={76} /><span className="feedback-head bad">{t('builderNotYet')}</span></div>}
        {status === 'right' && <div className="feedback-top"><CompanionReaction kind="correct" text={false} size={76} /><span className="feedback-head ok">✓ {t('correctHeader')}</span></div>}
        {finished && <button className="btn-ghost" style={{ alignSelf: 'center' }} onClick={() => void speakL(sentence)} aria-label={t('replayAudio')}>🔊 {t('hearAgain')}</button>}
      </div>
      <div className="action-zone">
        {finished ? (
          <button className="btn-primary" onClick={next}>{last ? t('continue') : t('nextBtn')}</button>
        ) : (
          <>
            {misses >= 1 && status !== 'building' && (
              <button className="btn-ghost" onClick={() => { tap(); setStatus('building'); setPlaced(builderHint(round.chunks, placed)); }}>💡 {t('builderHint')}</button>
            )}
            {misses >= 2 && status === 'wrong' && (
              <button className="btn-secondary" onClick={() => { setStatus('shown'); void speakL(sentence, 0.92); }}>{t('continue')}</button>
            )}
            <button className="btn-primary" disabled={placed.length !== round.chunks.length} onClick={check}>{t('builderCheck')}</button>
          </>
        )}
      </div>
    </>
  );
}
