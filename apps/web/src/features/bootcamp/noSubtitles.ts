import type { LocalizedText } from '@ready/content-schema';
import type { SpokenLine } from './types.js';

/**
 * NO SUBTITLES (Mission 28) — a PERFORMANCE mission, not a lesson: "I understood real conversations without subtitles."
 *
 *   🎧 opening card → 🚉 GET AROUND (4) → 🍝 EAT OUT (4) → 🌇 TALK TO SOMEONE (4) → 🎧 QUICK MIX (4) → ✅ result
 *
 * The explicit mode is `subtitles: false`: on the clean path the other person's line is HEARD — never written, never
 * translated, never paraphrased. The learner's possible answers are written, in the language being learned.
 *
 * THE RECOVERY LADDER (per line, never carried to the next one):
 *   clean      the line plays once at normal speed; the answers are on screen at once; replay is unlimited, free and
 *              changes nothing (`replayOf` — no state).
 *   1st miss   the SAME line again, slowly — still no text, no translation, no explanation.
 *   2nd miss   a tiny rescue transcript of THAT line only (target language, no translation). It is derived from the
 *              current line's misses, so it cannot outlive the line: progress resets it, and nothing else turns it on.
 *   3rd miss+  each wrong pick is also taken off, so a line always ends.
 *
 * No score, no percentage, no timer: the result names the three worlds understood. PURE and plain JSON: the content is
 * data (`NoSubtitlesPlan`); this module only moves the state and says what is on screen and what is heard.
 */

export type NsSceneId = 'station' | 'restaurant' | 'conversation';
export type NsPhase = 'scenes' | 'mix' | 'result';
export type NsBeat = 'ask' | 'said' | 'scene-end';

/** What a learner line DOES. A line asks for exactly one of these — two options with the same intent would both fit. */
export type NsIntent =
  | 'destination' | 'ticket-type' | 'payment' | 'route' | 'platform'
  | 'table' | 'drink' | 'order' | 'praise' | 'finish' | 'bill'
  | 'compliment' | 'first-time' | 'recommendation' | 'goodbye';

/** A line the learner may say (in the language being learned). */
export interface NsOption { id: string; itemId: string; text: string; intent: NsIntent }

export interface NsTurn {
  id: string;
  /** The world it belongs to (for a Quick Mix round: the world the variation comes from). */
  scene: NsSceneId;
  /** The other person's line — HEARD only. Its text exists for the audio, for QA and for the one-line rescue. */
  line: SpokenLine;
  /** The chunk of the line that decides the answer — the audit requires it to be verified prior. */
  core: string;
  /** The rest of the line that is NEW (if any): a contextual wrapper the answer never depends on. */
  wrapper?: string;
  /** What the line asks for: exactly one option has this intent. */
  asks: NsIntent;
  options: NsOption[];
  correct: string;
  /** A scene transition in the APP language ("Later…"): shown, never spoken, never a listening item. */
  cue?: LocalizedText;
}

/** A scene's semantic picture: context only, never answer data. `image` once the Astra pass lands. */
export interface NsArt { emoji: string; image?: string }

export interface NsScene {
  id: NsSceneId;
  icon: string;
  label: LocalizedText;
  /** The result row: "Transport understood". */
  understood: LocalizedText;
  art: NsArt;
  /** Whose figure speaks (an `npcFor` mission id; absent = a person). */
  cast?: string;
  /** The other person's last line — context only: heard, never tested. */
  closing: SpokenLine;
}

export interface NoSubtitlesPlan {
  id: 'no-subtitles';
  /** The mode, explicitly: no transcript and no translation of the other person on the clean path. */
  subtitles: false;
  scenes: NsScene[];
  /** The twelve scene decisions, in order (four per scene). */
  turns: NsTurn[];
  /** The four Quick Mix rounds. */
  mix: NsTurn[];
  mixArt: NsArt;
  copy: Record<'mix' | 'mixStage' | 'slow' | 'rescue' | 'resultTitle' | 'resultBody', LocalizedText>;
}

export interface NsAttempt { phase: 'scenes' | 'mix'; turn: string; correct: boolean; try: number }

export interface NsState {
  version: 1;
  plan: 'no-subtitles';
  phase: NsPhase;
  beat: NsBeat;
  /** Index into `turns` (scenes) or `mix` (mix). */
  cursor: number;
  /** Misses on the CURRENT line. */
  misses: number;
  /** Options taken off the current line from its third miss on. */
  struck: string[];
  attempts: NsAttempt[];
}

/** Normal speed (the clean path and its replays) and the slowed repeat after a miss. */
export const NORMAL_RATE = 0.95;
export const SLOW_RATE = 0.72;
/** The line is said slowly from this miss on, and the rescue transcript is open from this one. */
export const SLOW_AFTER = 1;
export const RESCUE_AFTER = 2;
const STRIKE_AFTER = 3;

export function startNoSubtitles(): NsState {
  return { version: 1, plan: 'no-subtitles', phase: 'scenes', beat: 'ask', cursor: 0, misses: 0, struck: [], attempts: [] };
}

const listOf = (plan: NoSubtitlesPlan, phase: NsPhase): NsTurn[] => (phase === 'mix' ? plan.mix : phase === 'scenes' ? plan.turns : []);

/** The line the learner is answering now (or just answered). */
export function currentTurn(plan: NoSubtitlesPlan, s: NsState): NsTurn | undefined {
  return listOf(plan, s.phase)[s.cursor];
}

const sceneOf = (plan: NoSubtitlesPlan, id: NsSceneId): NsScene => plan.scenes.find((x) => x.id === id)!;

/** Whether the tiny rescue transcript of the current line is open. Derived — it cannot persist past its line. */
export const rescueOpen = (s: NsState): boolean => s.beat === 'ask' && s.phase !== 'result' && s.misses >= RESCUE_AFTER;

/** Answer the current line. A miss changes only the current line's recovery; a fitting answer is then said. */
export function respond(plan: NoSubtitlesPlan, s: NsState, optionId: string): NsState {
  const turn = currentTurn(plan, s);
  if (!turn || s.beat !== 'ask' || s.phase === 'result') return s;
  const option = turn.options.find((o) => o.id === optionId);
  if (!option || s.struck.includes(optionId)) return s;
  const correct = optionId === turn.correct;
  const attempts = [...s.attempts, { phase: s.phase as 'scenes' | 'mix', turn: turn.id, correct, try: s.misses + 1 }];
  if (correct) return { ...s, beat: 'said', attempts };
  const misses = s.misses + 1;
  return { ...s, misses, struck: misses >= STRIKE_AFTER ? [...s.struck, optionId] : s.struck, attempts };
}

const fresh = (s: NsState, patch: Partial<NsState>): NsState => ({ ...s, beat: 'ask', misses: 0, struck: [], ...patch });

/** Move on from what the learner just said, or from the end of a scene. */
export function proceed(plan: NoSubtitlesPlan, s: NsState): NsState {
  const turn = currentTurn(plan, s);
  if (s.beat === 'said' && turn) {
    if (s.phase === 'mix') return s.cursor + 1 < plan.mix.length ? fresh(s, { cursor: s.cursor + 1 }) : fresh(s, { phase: 'result', cursor: 0 });
    const next = plan.turns[s.cursor + 1];
    return next && next.scene === turn.scene ? fresh(s, { cursor: s.cursor + 1 }) : { ...s, beat: 'scene-end', misses: 0, struck: [] };
  }
  if (s.beat === 'scene-end') {
    return s.cursor + 1 < plan.turns.length ? fresh(s, { cursor: s.cursor + 1 }) : fresh(s, { phase: 'mix', cursor: 0 });
  }
  return s;
}

/* ── what is on screen ─────────────────────────────────────────────────────────────────────────── */

export type NsScreen =
  | { kind: 'ask'; turn: NsTurn; scene: NsScene; options: NsOption[]; slow: boolean; rescue: string | null; mix: boolean }
  | { kind: 'said'; turn: NsTurn; scene: NsScene; said: NsOption; mix: boolean }
  | { kind: 'scene-end'; scene: NsScene }
  | { kind: 'result'; scenes: NsScene[] };

export function nsScreen(plan: NoSubtitlesPlan, s: NsState): NsScreen {
  if (s.phase === 'result') return { kind: 'result', scenes: plan.scenes };
  const turn = currentTurn(plan, s)!;
  const scene = sceneOf(plan, turn.scene);
  const mix = s.phase === 'mix';
  if (s.beat === 'scene-end') return { kind: 'scene-end', scene };
  if (s.beat === 'said') return { kind: 'said', turn, scene, said: turn.options.find((o) => o.id === turn.correct)!, mix };
  return {
    kind: 'ask', turn, scene, mix,
    options: turn.options.filter((o) => !s.struck.includes(o.id)),
    slow: s.misses >= SLOW_AFTER,
    rescue: rescueOpen(s) ? turn.line.en : null,
  };
}

/** What is heard as a screen appears. Never awaited by anything: the answers are already there. A cue ("Later…") is
 *  never part of it. The result is silent. */
export function nsSpeech(screen: NsScreen): { text: string; rate: number } | null {
  switch (screen.kind) {
    case 'ask': return { text: screen.turn.line.en, rate: screen.slow ? SLOW_RATE : NORMAL_RATE };
    case 'said': return { text: screen.said.text, rate: NORMAL_RATE };
    case 'scene-end': return { text: screen.scene.closing.en, rate: NORMAL_RATE };
    default: return null;
  }
}

/** The replay button: the SAME line again, at the pace it is at now. It moves nothing — there is no state to change. */
export function replayOf(screen: NsScreen): { text: string; rate: number } | null {
  if (screen.kind === 'ask') return nsSpeech(screen);
  if (screen.kind === 'scene-end') return nsSpeech(screen);
  return null;
}

/** 🚉 → 🍝 → 🌇 → 🎧 → ✅ — non-numeric: each stage is done, current or next. */
export type NsStage = NsSceneId | 'mix' | 'result';
export function nsProgress(plan: NoSubtitlesPlan, s: NsState): { id: NsStage; state: 'done' | 'current' | 'next' }[] {
  const stages: NsStage[] = [...plan.scenes.map((x) => x.id), 'mix', 'result'];
  const now: NsStage = s.phase === 'result' ? 'result' : s.phase === 'mix' ? 'mix' : currentTurn(plan, s)!.scene;
  const at = stages.indexOf(now);
  return stages.map((id, i) => {
    // A scene whose closing line is on screen is already complete.
    const done = i < at || (i === at && s.beat === 'scene-end') || (id === 'result' && s.phase === 'result');
    return { id, state: done ? 'done' : i === at ? 'current' : 'next' };
  });
}
