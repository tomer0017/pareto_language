import type { LocalizedText } from '@ready/content-schema';
import type { SpokenLine } from './types.js';

/**
 * The PERFORMANCE engine — Mission 28 (No Subtitles), Mission 29 (the Dress Rehearsal) and Mission 30 (A Complete Day
 * Abroad Alone: five scenes, three acknowledgements that play by themselves as `aside` / `ack` beats, and a `handoff`
 * to the mission's own finale instead of a result screen). What follows describes Mission 28, where it began.
 *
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

/** A scene of a performance: Mission 28's station · restaurant · conversation, Mission 29's ride · dinner · meal · pay,
 *  Mission 30's morning · taxi · meal · conversation · night. */
export type NsSceneId = string;
export type NsPhase = 'scenes' | 'mix' | 'result';
/** `aside` / `ack` (Mission 30): after a decision the other person goes on and the learner acknowledges — both play by
 *  themselves, with no tap and no choice (a natural continuation, never a decision). */
export type NsBeat = 'ask' | 'said' | 'aside' | 'ack' | 'scene-end';

/** What a learner line DOES. A line asks for exactly one of these — two options with the same intent would both fit. */
export type NsIntent =
  | 'destination' | 'ticket-type' | 'payment' | 'route' | 'platform'
  | 'table' | 'drink' | 'order' | 'praise' | 'finish' | 'bill'
  | 'compliment' | 'first-time' | 'recommendation' | 'goodbye'
  // Mission 29 — the evening
  | 'address' | 'stop' | 'done' | 'complaint' | 'what-ordered' | 'accept' | 'price' | 'yes' | 'origin'
  // Mission 30 — the day
  | 'key' | 'request' | 'duration' | 'past' | 'liked' | 'next-place' | 'stay' | 'opinion' | 'ask-back' | 'confirm' | 'how-was'
  | 'booking' | 'know' | 'lodging' | 'after' | 'plan';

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
  /** After the answer, the story goes on by itself (Mission 30): the other person's next line, then the learner's
   *  acknowledgement — written and heard, never a choice, never a tap. Context: nothing depends on understanding it. */
  aside?: NsAside;
}

/** A non-decision beat: the other person's line and the learner's acknowledgement (in the language being learned). */
export interface NsAside { line: SpokenLine; reply: string }

/** A scene's semantic picture: context only, never answer data. `image` once the Astra pass lands. */
export interface NsArt { emoji: string; image?: string }

export interface NsScene {
  id: NsSceneId;
  icon: string;
  label: LocalizedText;
  /** The result row: "Transport understood". */
  understood: LocalizedText;
  /** Shown in the progress strip INSTEAD of icon / label while the scene is still ahead — so a stage never announces
   *  what is about to happen (Mission 29: a neutral 🍽️ meal until the wrong dish is served, then ⚠️). */
  veil?: { icon: string; label: LocalizedText };
  art: NsArt;
  /** Whose figure speaks (an `npcFor` mission id; absent = a person). */
  cast?: string;
  /** The other person's last line — context only: heard, never tested. */
  closing: SpokenLine;
}

/**
 * A PERFORMANCE plan — the scenes, their decisions, an optional mix, the result. Two modes, explicit:
 *   subtitles: false — No Subtitles (Mission 28): the other person is heard, never written; the rescue is the line.
 *   subtitles: true  — the Dress Rehearsal (Mission 29): the line is written in the language being learned, never
 *                      translated before the answer; the rescue (a second miss) is that one line's meaning.
 */
export interface NoSubtitlesPlan {
  id: 'no-subtitles' | 'full-evening' | 'complete-day';
  /** The mode, explicitly: whether the other person's line is written (never translated) on the clean path. */
  subtitles: boolean;
  scenes: NsScene[];
  /** The twelve scene decisions, in order (four per scene). */
  turns: NsTurn[];
  /** The Quick Mix rounds (none in a rehearsal — its last scene is the final). */
  mix: NsTurn[];
  mixArt?: NsArt;
  /** Mission 30: the last scene's end ENDS the step — no result screen and no ✅ stage of its own; the mission's finale
   *  (its summary step) follows at once. */
  handoff?: boolean;
  copy: { mix?: LocalizedText; mixStage?: LocalizedText; slow: LocalizedText; rescue: LocalizedText; resultTitle: LocalizedText; resultBody: LocalizedText };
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

/** After a scene decision (and its aside, if any): the next line of the same scene, or the scene's end. */
const onward = (plan: NoSubtitlesPlan, s: NsState, turn: NsTurn): NsState => {
  const next = plan.turns[s.cursor + 1];
  return next && next.scene === turn.scene ? fresh(s, { cursor: s.cursor + 1 }) : { ...s, beat: 'scene-end', misses: 0, struck: [] };
};

/** Move on from what the learner just said, or from the end of a scene. */
export function proceed(plan: NoSubtitlesPlan, s: NsState): NsState {
  const turn = currentTurn(plan, s);
  if (s.beat === 'said' && turn) {
    if (s.phase === 'mix') return s.cursor + 1 < plan.mix.length ? fresh(s, { cursor: s.cursor + 1 }) : fresh(s, { phase: 'result', cursor: 0 });
    if (turn.aside) return { ...s, beat: 'aside', misses: 0, struck: [] };
    return onward(plan, s, turn);
  }
  if (s.beat === 'aside' && turn) return { ...s, beat: 'ack' };
  if (s.beat === 'ack' && turn) return onward(plan, s, turn);
  if (s.beat === 'scene-end') {
    if (s.cursor + 1 < plan.turns.length) return fresh(s, { cursor: s.cursor + 1 });
    // The last scene ends: on to the Quick Mix — or, with none (a rehearsal: its last scene is the final), the result.
    return fresh(s, { phase: plan.mix.length ? 'mix' : 'result', cursor: 0 });
  }
  return s;
}

/* ── what is on screen ─────────────────────────────────────────────────────────────────────────── */

export type NsScreen =
  | { kind: 'ask'; turn: NsTurn; scene: NsScene; options: NsOption[]; slow: boolean; rescue: string | null; mix: boolean }
  | { kind: 'said'; turn: NsTurn; scene: NsScene; said: NsOption; mix: boolean }
  | { kind: 'aside'; turn: NsTurn; scene: NsScene; aside: NsAside }
  | { kind: 'ack'; turn: NsTurn; scene: NsScene; aside: NsAside }
  | { kind: 'scene-end'; scene: NsScene }
  | { kind: 'result'; scenes: NsScene[] };

export function nsScreen(plan: NoSubtitlesPlan, s: NsState): NsScreen {
  if (s.phase === 'result') return { kind: 'result', scenes: plan.scenes };
  const turn = currentTurn(plan, s)!;
  const scene = sceneOf(plan, turn.scene);
  const mix = s.phase === 'mix';
  if (s.beat === 'scene-end') return { kind: 'scene-end', scene };
  if (s.beat === 'said') return { kind: 'said', turn, scene, said: turn.options.find((o) => o.id === turn.correct)!, mix };
  if ((s.beat === 'aside' || s.beat === 'ack') && turn.aside) return { kind: s.beat, turn, scene, aside: turn.aside };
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
    case 'aside': return { text: screen.aside.line.en, rate: NORMAL_RATE };
    case 'ack': return { text: screen.aside.reply, rate: NORMAL_RATE };
    case 'scene-end': return { text: screen.scene.closing.en, rate: NORMAL_RATE };
    default: return null;
  }
}

/** The replay button: the SAME line again, at the pace it is at now. It moves nothing — there is no state to change.
 *  An aside plays by itself and has none. */
export function replayOf(screen: NsScreen): { text: string; rate: number } | null {
  if (screen.kind === 'ask') return nsSpeech(screen);
  if (screen.kind === 'scene-end') return nsSpeech(screen);
  return null;
}

/** 🚉 → 🍽️ → 🌇 → 🎧 → ✅ — non-numeric: each stage is done, current or next, with what it shows (a veiled scene shows
 *  its veil until it is reached). A plan with no mix has no mix stage; a plan that hands off (Mission 30: 🌅 → 🚕 → 🍽️ →
 *  🌆 → 🌙) has no ✅ stage either — the scenes are the whole timeline. */
export type NsStage = NsSceneId | 'mix' | 'result';
export function nsProgress(plan: NoSubtitlesPlan, s: NsState): { id: NsStage; state: 'done' | 'current' | 'next'; icon: string; label?: LocalizedText }[] {
  const stages: NsStage[] = [...plan.scenes.map((x) => x.id), ...(plan.mix.length ? ['mix'] : []), ...(plan.handoff ? [] : ['result'] as const)];
  const now: NsStage = s.phase === 'result' ? 'result' : s.phase === 'mix' ? 'mix' : currentTurn(plan, s)!.scene;
  // A plan that hands off has no ✅ stage: once its day is over, every scene is done.
  const at = stages.includes(now) ? stages.indexOf(now) : stages.length;
  return stages.map((id, i) => {
    // A scene whose closing line is on screen is already complete.
    const done = i < at || (i === at && s.beat === 'scene-end') || (id === 'result' && s.phase === 'result');
    const state = done ? 'done' : i === at ? 'current' : 'next';
    const sc = plan.scenes.find((x) => x.id === id);
    const look = sc ? (state === 'next' && sc.veil ? sc.veil : { icon: sc.icon, label: sc.label }) : id === 'mix' ? { icon: '🎧', label: plan.copy.mixStage } : { icon: '✅' };
    return { id, state, icon: look.icon, ...(look.label ? { label: look.label } : {}) };
  });
}
