import type { LocalizedText } from '@ready/content-schema';
import { seededShuffle } from '../../shared/util/shuffle.js';
import type { SpokenLine } from './types.js';

/**
 * THE CITY CHECKPOINT (Mission 24) — "Can this learner handle a day in the city without freezing?"
 *
 *   ⚡ CITY SCAN        six comprehension checks of the other person's language, nothing taught first,
 *                       no feedback: a miss only sets `needsRepair[capability]`.
 *   🩹 QUICK FIX        ONLY the scan's misses — one unit each: the line and its meaning (a card), then ONE
 *                       fresh recognition check (a new line, same function). Zero misses → no screen at all.
 *   🗺️ CITY RUN         the four canonical scenes, once each, no teaching: 🚉 → 🧭 → 🍝 → 💬. A first miss →
 *                       the same line again, slowly (no translation, no answer); a second → one tiny cue;
 *                       then the conversation goes on — never restarted.
 *   🔀 CITY MIX         transfer: ≤ 6 rounds, the same functions with new, verified-prior details.
 *   🔧 FINAL REPAIR     ONLY what is still unresolved: a reminder, then one fresh check, per capability.
 *   ✅ CITY READY       six capabilities, each ✓ — or ✓ fixed during the run. Never a score.
 *
 * A skill is RESOLVED when its latest evidence (scan → fix → run → mix, in that order) is a first-try
 * success: a later fresh success outweighs an earlier miss, a later miss outweighs an earlier success.
 * The whole state is plain JSON (saved per mission by the store, restorable). PURE: the content is data
 * (`CityPlan`); this module only moves the state and says what is on screen.
 */

export type CityPhase = 'scan' | 'fix' | 'run' | 'mix' | 'repair' | 'ready';
export type CityBeat = 'ask' | 'card' | 'reveal' | 'stop-end';
export type CityStopId = 'transport' | 'locals' | 'problem' | 'catch-up';

/** The six capabilities the result shows. */
export type CityCapability = 'transport' | 'recommendation' | 'problem' | 'past' | 'future' | 'conversation';
export const CAPABILITIES: readonly CityCapability[] = ['transport', 'recommendation', 'problem', 'past', 'future', 'conversation'];
/** What a task proves — finer than a capability, so a repair targets what actually went wrong. */
export type CitySkill = 'ticket' | 'route' | 'recommendation' | 'problem' | 'past' | 'future' | 'ask-back' | 'uncertainty';
export const SKILLS: readonly CitySkill[] = ['ticket', 'route', 'recommendation', 'problem', 'past', 'future', 'ask-back', 'uncertainty'];
export const SKILL_CAPABILITY: Readonly<Record<CitySkill, CityCapability>> = {
  ticket: 'transport', route: 'transport', recommendation: 'recommendation', problem: 'problem', past: 'past', future: 'future', 'ask-back': 'conversation', uncertainty: 'conversation',
};
/** The scan's six capabilities (what a scan miss marks for repair) and the skill each one is evidence of. */
export type ScanCapability = 'transport-type' | 'schedule' | 'recommendation' | 'ordered-item' | 'past-location' | 'future-duration';
export const SCAN_CAPABILITIES: readonly ScanCapability[] = ['transport-type', 'schedule', 'recommendation', 'ordered-item', 'past-location', 'future-duration'];
export const SCAN_SKILL: Readonly<Record<ScanCapability, CitySkill>> = {
  'transport-type': 'ticket', schedule: 'route', recommendation: 'recommendation', 'ordered-item': 'problem', 'past-location': 'past', 'future-duration': 'future',
};

/* ── the plan (content as data) ────────────────────────────────────────────────────────────────── */

/** A meaning, in the app language — what the person is asking or saying. Never a word-for-word translation. */
export interface MeaningOption { id: string; emoji: string; label: LocalizedText }
/** A changed detail inside a taught sentence ("I ordered the pasta." → "the chicken"): the audit checks it. */
export interface DetailSwap { frameItemId: string; from: string; to: string }
/** A line the learner may say, in the language being learned. */
export interface SayOption { id: string; itemId: string; text: string; meaning: LocalizedText; swap?: DetailSwap }
/** The learner's own situation (what they ordered, where they are going) — never the other person's words. */
export interface CityFact { emoji: string; text: LocalizedText }

interface TaskBase { id: string; skill: CitySkill; cue: SpokenLine }
/** Understand the other person: pick what they mean. */
export interface MeaningTask extends TaskBase { kind: 'meaning'; question: LocalizedText; options: MeaningOption[]; correct: string }
/** Answer the other person: pick the line that fits. */
export interface SayTask extends TaskBase {
  kind: 'say';
  options: SayOption[];
  correct: string;
  fact?: CityFact;
  /** What the learner already said, just before this line (the conversation keeps going). */
  before?: string;
  /** The tiny cue a second miss shows ("🎫 They're asking which ticket.") — what is asked, never the answer. */
  hint: LocalizedText;
  /** A tiny chip on the other person's line naming its FUNCTION ("💡 Recommendation") — shown with the line, never a gate. */
  gloss?: LocalizedText;
}
export type CityTask = MeaningTask | SayTask;
export interface ScanTask extends MeaningTask { capability: ScanCapability }
export interface RunTurn extends SayTask { stop: CityStopId }
export interface FixUnit { capability: ScanCapability; meaning: LocalizedText; check: MeaningTask }
export interface RepairUnit { skill: CitySkill; reminder: LocalizedText; check: SayTask }

export interface CityStop { id: CityStopId; icon: string; label: LocalizedText; facts: CityFact[]; closing: SpokenLine }

export interface CityPlan {
  id: 'city-day';
  scan: ScanTask[];
  fix: FixUnit[];
  stops: CityStop[];
  run: RunTurn[];
  mix: SayTask[];
  repair: RepairUnit[];
  capabilities: { id: CityCapability; icon: string; label: LocalizedText }[];
  copy: Record<'scan' | 'fix' | 'run' | 'mix' | 'repair' | 'readyTitle' | 'readyBody' | 'fixed' | 'practice' | 'slow', LocalizedText>;
}

/* ── state ─────────────────────────────────────────────────────────────────────────────────────── */

export interface CityAttempt {
  phase: Exclude<CityPhase, 'ready'>;
  task: string;
  skill: CitySkill;
  correct: boolean;
  /** 1 = the first answer to this task, 2 = after one miss, … */
  try: number;
}

export interface CityState {
  version: 1;
  plan: 'city-day';
  phase: CityPhase;
  beat: CityBeat;
  /** Task ids (scan · run · mix), scan capabilities (fix) or skills (repair) — the current phase's work. */
  agenda: string[];
  cursor: number;
  /** Misses on the current task so far. */
  misses: number;
  /** Options taken off the current turn from its third miss on (each wrong pick), so a turn always ends. */
  struck: string[];
  needsRepair: Partial<Record<ScanCapability, true>>;
  attempts: CityAttempt[];
  /** The last pick — kept only so a reveal can show it. */
  lastPick: string | null;
}

/* ── plan lookups ──────────────────────────────────────────────────────────────────────────────── */

const fixOf = (plan: CityPlan, cap: string): FixUnit => plan.fix.find((f) => f.capability === cap)!;
const repairOf = (plan: CityPlan, skill: string): RepairUnit => plan.repair.find((r) => r.skill === skill)!;

/** The task the learner is answering now (for a card or a stop-end: the task it belongs to). */
export function currentTask(plan: CityPlan, state: CityState): CityTask | undefined {
  const key = state.agenda[state.cursor];
  if (key === undefined) return undefined;
  switch (state.phase) {
    case 'scan': return plan.scan.find((t) => t.id === key);
    case 'fix': return fixOf(plan, key).check;
    case 'run': return plan.run.find((t) => t.id === key);
    case 'mix': return plan.mix.find((t) => t.id === key);
    case 'repair': return repairOf(plan, key).check;
    default: return undefined;
  }
}

/* ── transitions ───────────────────────────────────────────────────────────────────────────────── */

export function startCity(plan: CityPlan): CityState {
  return { version: 1, plan: plan.id, phase: 'scan', beat: 'ask', agenda: plan.scan.map((t) => t.id), cursor: 0, misses: 0, struck: [], needsRepair: {}, attempts: [], lastPick: null };
}

const fresh = { misses: 0, struck: [] as string[], lastPick: null };

function enter(plan: CityPlan, state: CityState, phase: CityPhase): CityState {
  const base = { ...state, ...fresh, phase, cursor: 0 };
  if (phase === 'fix') {
    const agenda = SCAN_CAPABILITIES.filter((c) => state.needsRepair[c]);
    return agenda.length ? { ...base, agenda, beat: 'card' } : enter(plan, state, 'run');
  }
  if (phase === 'run') return { ...base, agenda: plan.run.map((t) => t.id), beat: 'ask' };
  if (phase === 'mix') return { ...base, agenda: plan.mix.map((t) => t.id), beat: 'ask' };
  if (phase === 'repair') {
    const agenda = repairAgenda(plan, state);
    return agenda.length ? { ...base, agenda, beat: 'card' } : enter(plan, state, 'ready');
  }
  return { ...base, phase: 'ready', agenda: [], beat: 'ask' };
}

const NEXT: Record<Exclude<CityPhase, 'ready'>, CityPhase> = { scan: 'fix', fix: 'run', run: 'mix', mix: 'repair', repair: 'ready' };

function advance(plan: CityPlan, state: CityState): CityState {
  if (state.phase === 'ready') return state;
  const cursor = state.cursor + 1;
  if (cursor < state.agenda.length) return { ...state, ...fresh, cursor, beat: state.phase === 'fix' || state.phase === 'repair' ? 'card' : 'ask' };
  return enter(plan, state, NEXT[state.phase]);
}

/** After a run turn is answered: close its stop (its closing line, the ✓), or go on. */
function afterTurn(plan: CityPlan, state: CityState): CityState {
  const here = plan.run.find((t) => t.id === state.agenda[state.cursor])!;
  const following = plan.run.find((t) => t.id === state.agenda[state.cursor + 1]);
  if (!following || following.stop !== here.stop) return { ...state, ...fresh, beat: 'stop-end' };
  return advance(plan, state);
}

/** The learner answers the current task (beat `ask`). Anything else is ignored. */
export function respond(plan: CityPlan, state: CityState, pick: string): CityState {
  const task = currentTask(plan, state);
  if (!task || state.beat !== 'ask' || state.phase === 'ready' || state.struck.includes(pick)) return state;
  if (!task.options.some((o) => o.id === pick)) return state;
  const correct = pick === task.correct;
  const attempt: CityAttempt = { phase: state.phase, task: task.id, skill: task.skill, correct, try: state.misses + 1 };
  const next: CityState = { ...state, attempts: [...state.attempts, attempt], lastPick: pick };
  switch (state.phase) {
    case 'scan': {
      // A miss is noted by capability — never shown, never scored.
      const cap = (task as ScanTask).capability;
      return advance(plan, correct ? next : { ...next, needsRepair: { ...next.needsRepair, [cap]: true } });
    }
    case 'run': {
      if (correct) return afterTurn(plan, next);
      // 1st miss: the same line again, slowly — the same choices. 2nd: the tiny cue, the same choices.
      // From the 3rd on, each wrong pick is taken away, so a turn always ends.
      const misses = state.misses + 1;
      return { ...next, misses, struck: misses >= 3 ? [...state.struck, pick] : state.struck, beat: 'ask' };
    }
    default: // fix · mix · repair: one answer each; a miss shows the line that fits, then moves on.
      return correct ? advance(plan, next) : { ...next, beat: 'reveal' };
  }
}

/** Continue from a beat that only shows something: a fix / repair card, a reveal, a stop's end. */
export function proceed(plan: CityPlan, state: CityState): CityState {
  if (state.phase === 'ready') return state;
  if (state.beat === 'card') return { ...state, beat: 'ask' };
  if (state.beat === 'reveal' || state.beat === 'stop-end') return advance(plan, state);
  return state;
}

/* ── evidence ──────────────────────────────────────────────────────────────────────────────────── */

/** One verdict per task answered (its FIRST answer), in order — the evidence a skill is judged on. */
function evidence(state: CityState, skill: CitySkill, phases: readonly CityAttempt['phase'][]): boolean[] {
  return state.attempts.filter((a) => a.skill === skill && a.try === 1 && phases.includes(a.phase)).map((a) => a.correct);
}
const BEFORE_REPAIR = ['scan', 'fix', 'run', 'mix'] as const;
/** Still unresolved before the final repair: the latest evidence is a miss. */
export const isUnresolved = (state: CityState, skill: CitySkill): boolean => evidence(state, skill, BEFORE_REPAIR).at(-1) === false;
export const everMissed = (state: CityState, skill: CitySkill): boolean => state.attempts.some((a) => a.skill === skill && !a.correct);

/** The final repair's work: one unit per capability with an unresolved skill — the first such skill. */
export function repairAgenda(plan: CityPlan, state: CityState): CitySkill[] {
  return CAPABILITIES.flatMap((cap) => {
    const skill = SKILLS.find((s) => SKILL_CAPABILITY[s] === cap && isUnresolved(state, s) && plan.repair.some((r) => r.skill === s));
    return skill ? [skill] : [];
  });
}

/* ── reading the state ─────────────────────────────────────────────────────────────────────────── */

export type CityOutcome = 'ready' | 'fixed' | 'practice';
export interface CityReport { capabilities: { id: CityCapability; outcome: CityOutcome }[] }

/** Each capability: ✓ ready (never missed) · ✓ fixed during the run · ↻ worth one more practice (its final check missed). */
export function cityReport(state: CityState): CityReport {
  return {
    capabilities: CAPABILITIES.map((id) => {
      const skills = SKILLS.filter((s) => SKILL_CAPABILITY[s] === id);
      const final = state.attempts.filter((a) => a.phase === 'repair' && skills.includes(a.skill));
      const outcome: CityOutcome = final.some((a) => !a.correct) ? 'practice' : skills.some((s) => everMissed(state, s)) ? 'fixed' : 'ready';
      return { id, outcome };
    }),
  };
}

/** 🚉 → 🧭 → 🍝 → 💬: each stop done / current / next. Before the run nothing is ticked; after it, all are. */
export function routeProgress(plan: CityPlan, state: CityState): { id: CityStopId; state: 'done' | 'current' | 'next' }[] {
  if (state.phase === 'scan' || state.phase === 'fix') return plan.stops.map((s) => ({ id: s.id, state: 'next' }));
  if (state.phase !== 'run') return plan.stops.map((s) => ({ id: s.id, state: 'done' }));
  const turn = plan.run.find((t) => t.id === state.agenda[state.cursor])!;
  const at = plan.stops.findIndex((s) => s.id === turn.stop);
  return plan.stops.map((s, i) => ({ id: s.id, state: i < at || (i === at && state.beat === 'stop-end') ? 'done' : i === at ? 'current' : 'next' }));
}

/** Answered screens by phase — one answer is one interaction. */
export function cityInteractions(state: CityState): Record<CityAttempt['phase'], number> {
  const out = { scan: 0, fix: 0, run: 0, mix: 0, repair: 0 };
  for (const a of state.attempts) out[a.phase] += 1;
  return out;
}

/** Whether a saved value is a sound state of THIS plan (else the checkpoint starts over). */
export function isCityRestorable(plan: CityPlan, raw: unknown): raw is CityState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Partial<CityState>;
  const keys = new Set<string>([...plan.scan, ...plan.run, ...plan.mix].map((t) => t.id).concat(plan.fix.map((f) => f.capability), plan.repair.map((r) => r.skill)));
  return s.version === 1 && s.plan === plan.id
    && ['scan', 'fix', 'run', 'mix', 'repair', 'ready'].includes(s.phase as string)
    && ['ask', 'card', 'reveal', 'stop-end'].includes(s.beat as string)
    && Array.isArray(s.agenda) && s.agenda.every((k) => keys.has(k))
    && typeof s.cursor === 'number' && (s.phase === 'ready' || s.cursor < s.agenda.length)
    && typeof s.misses === 'number' && Array.isArray(s.struck) && Array.isArray(s.attempts)
    && !!s.needsRepair && typeof s.needsRepair === 'object';
}

/* ── what the screen shows ─────────────────────────────────────────────────────────────────────── */

export type CityScreen =
  /** Understand: the other person's line + what to find out + meanings (shown at once — never after the audio). */
  | { kind: 'meaning'; phase: CityPhase; task: MeaningTask; options: MeaningOption[] }
  /** Answer: the other person's line + the lines that may fit. `slow` after a first miss; `hint` after a second. */
  | { kind: 'say'; phase: CityPhase; task: SayTask; options: SayOption[]; slow: boolean; hint?: LocalizedText; stop?: CityStop }
  /** A fix / repair card: the line (fix) or the situation (repair), and what it means. */
  | { kind: 'card'; phase: CityPhase; line?: SpokenLine; meaning: LocalizedText }
  /** After a miss in the fix, the mix or the repair: the answer that fits. */
  | { kind: 'reveal'; phase: CityPhase; task: CityTask; answer: string; meaning: LocalizedText; picked: string | null }
  | { kind: 'stop-end'; stop: CityStop }
  | { kind: 'ready'; report: CityReport };

const seedOf = (text: string): number => [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);

/** The options of a task, in an order that changes with each attempt (never by position) — minus the struck ones. */
export function taskOptions<T extends { id: string }>(task: { id: string; options: T[] }, state: CityState): T[] {
  return seededShuffle(task.options, seedOf(`${task.id}#${state.attempts.length}`)).filter((o) => !state.struck.includes(o.id));
}

/** The one screen the state stands for. PURE — so a test can prove what is (and is not) on screen when. */
export function cityScreen(plan: CityPlan, state: CityState): CityScreen {
  if (state.phase === 'ready') return { kind: 'ready', report: cityReport(state) };
  const task = currentTask(plan, state)!;
  if (state.beat === 'stop-end') return { kind: 'stop-end', stop: plan.stops.find((s) => s.id === (task as RunTurn).stop)! };
  if (state.beat === 'card') {
    if (state.phase === 'fix') { const f = fixOf(plan, state.agenda[state.cursor]!); return { kind: 'card', phase: 'fix', line: plan.scan.find((t) => t.capability === f.capability)!.cue, meaning: f.meaning }; }
    return { kind: 'card', phase: state.phase, meaning: repairOf(plan, state.agenda[state.cursor]!).reminder };
  }
  if (state.beat === 'reveal') {
    if (task.kind === 'meaning') { const o = task.options.find((x) => x.id === task.correct)!; return { kind: 'reveal', phase: state.phase, task, answer: o.emoji, meaning: o.label, picked: state.lastPick }; }
    const o = task.options.find((x) => x.id === task.correct)!;
    return { kind: 'reveal', phase: state.phase, task, answer: o.text, meaning: o.meaning, picked: state.lastPick };
  }
  if (task.kind === 'meaning') return { kind: 'meaning', phase: state.phase, task, options: taskOptions(task, state) };
  const stop = state.phase === 'run' ? plan.stops.find((s) => s.id === (task as RunTurn).stop) : undefined;
  return { kind: 'say', phase: state.phase, task, options: taskOptions(task, state), slow: state.misses >= 1, ...(state.misses >= 2 ? { hint: task.hint } : {}), ...(stop ? { stop } : {}) };
}

/**
 * What the screen says aloud when it appears — never a gate: the options are already on screen, the
 * learner may answer during the audio, and the next speech cancels this one (`speak` supersedes).
 * A first miss in the run re-asks the SAME line, slowly.
 */
export function screenSpeech(screen: CityScreen): { text: string; rate: number } | null {
  if (screen.kind === 'meaning') return { text: screen.task.cue.en, rate: 0.95 };
  if (screen.kind === 'say') return { text: screen.task.cue.en, rate: screen.slow ? 0.72 : screen.task.cue.pace === 'fast' ? 1.05 : 0.95 };
  if (screen.kind === 'card') return screen.line ? { text: screen.line.en, rate: 0.85 } : null;
  if (screen.kind === 'reveal' && screen.task.kind === 'say') return { text: screen.answer, rate: 0.9 };
  if (screen.kind === 'stop-end') return { text: screen.stop.closing.en, rate: 0.95 };
  return null;
}
