import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BOOTCAMP_PLAN } from './plan.js';
import { validatePracticeStep } from './practiceEngines.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { RETIRED_SENTENCES } from './retired.js';
import type { BootcampDayContent, BootcampStep } from './types.js';

/** Sentences the Mission 15 pass archived (it has its own test: mission15.test.ts). */
const M15_PASS_RETIRED = ['phrase.diet.is-spicy', 'reply.diet.let-me-check', 'reply.diet.make-without', 'reply.diet.contains-nuts', 'reply.diet.not-spicy', 'reply.diet.anything-else-allergic'];

/**
 * Practice depth — Missions 19–24 (City & Conversation). The point of the phase is to stop sounding
 * like a phrasebook: tell a small story, say what comes next, complain politely, give an opinion and
 * a reason. What each mission must now train is pinned; the checkpoint proves instead of teaching;
 * and everything this pass was NOT allowed to touch — Missions 01–18, Missions 25–30, the dialogues
 * of 19–23 — is fingerprinted. (Missions 19 and 20 have their own passes since — the train ride: mission19.test.ts;
 * yesterday's story: mission20.test.ts.)
 */
const LANGS = ['en', 'fr', 'es'] as const;
type Lang = (typeof LANGS)[number];
const strip = (id: string | undefined): string => (id ?? '').replace(/^[a-z]{2}\./, '');
const mission = (n: number, lang: Lang = 'en'): BootcampDayContent => MISSIONS_BY_LANG[lang]![BOOTCAMP_PLAN[n - 1]!.day]!;
const stepsOf = <K extends BootcampStep['kind']>(day: BootcampDayContent, kind: K): Extract<BootcampStep, { kind: K }>[] =>
  day.steps.filter((s): s is Extract<BootcampStep, { kind: K }> => s.kind === kind);
const text = (day: BootcampDayContent, id: string): string => day.items.find((i) => strip(i.id) === id)!.text;
const reviewed = (day: BootcampDayContent): string[] => stepsOf(day, 'swipe').flatMap((s) => s.itemIds.map(strip));

/* ── vocabulary: what a learner has met ──────────────────────────────────────────────────────── */

const PROPER = new Set(['cohen', 'mama', 'rosa', 'vietnam', 'hanoi', 'hanoï', 'hanói', 'thailand', 'thaïlande', 'tailandia', 'argentina', 'argentine', 'israel', 'israël']);
const words = (s: string): string[] => s.toLowerCase().replace(/[’`]/g, "'").split(/[^\p{L}']+/u).map((w) => w.replace(/^'+|'+$/g, '')).filter((w) => w && !PROPER.has(w));

/* ── scope ───────────────────────────────────────────────────────────────────────────────────── */

describe('scope: only the Practice of Missions 19–24 changed', () => {
  it('Missions 01–24 have their own passes (mission01.test.ts … mission24.test.ts)', async () => {
    const { existsSync } = await import('node:fs');
    for (let n = 1; n <= 24; n++) expect(existsSync(fileURLToPath(new URL(`./mission${String(n).padStart(2, '0')}.test.ts`, import.meta.url))), `M${n}`).toBe(true);
  });
  // (Mission 23 — its dialogue, opening, practice and sentences — has its own pass since: mission23.test.ts.)
  it('nothing was retired in this pass: the archive still holds the same seven sentences (plus those the later Mission 03, 05 and 06 passes retired)', () => {
    for (const lang of LANGS) expect(RETIRED_SENTENCES[lang].filter((r) => !M15_PASS_RETIRED.includes(r.id.slice(3)) && r.retiredFrom !== 'coffee-shop' && r.retiredFrom !== 'directions' && r.retiredFrom !== 'airport-border' && r.retiredFrom !== 'taxi' && r.retiredFrom !== 'shopping' && r.retiredFrom !== 'hobbies-free-time' && r.retiredFrom !== 'public-transport' && r.retiredFrom !== 'past-events' && r.retiredFrom !== 'opinions-reactions' && r.retiredFrom !== 'lost-stolen-police' && r.retiredFrom !== 'pharmacy-health' && r.retiredFrom !== 'emergency' && r.retiredFrom !== 'future-plans' && r.retiredFrom !== 'fixing-problems' && !['reply.super.over-there', 'reply.super.sold-out'].includes(r.id.slice(3)) && !['reply.hotel.sign-here', 'reply.hotel.second-floor'].includes(r.id.slice(3))), lang).toHaveLength(7);
    expect(RETIRED_SENTENCES.en.some((r) => r.retiredFrom !== 'public-transport' && r.retiredFrom !== 'past-events' && r.retiredFrom !== 'future-plans' && r.retiredFrom !== 'fixing-problems' && r.retiredFrom !== 'opinions-reactions' && r.retiredFrom !== 'lost-stolen-police' && /trans\.|past\.|future\.|fix\.|opin\./.test(r.id))).toBe(false); // (the Mission 19 pass archived four: mission19.test.ts; the Mission 20 pass one: mission20.test.ts; the Mission 21 pass seven: mission21.test.ts; the Mission 22 pass six: mission22.test.ts)
  });
  it('mission order, ids and registry keys are unchanged', () => {
    expect(BOOTCAMP_PLAN.slice(18, 24).map((m) => `${m.id}:${m.day}`)).toEqual(['public-transport:18', 'past-events:34', 'future-plans:35', 'fixing-problems:24', 'opinions-reactions:36', 'city-day-checkpoint:23']);
    expect(BOOTCAMP_PLAN).toHaveLength(30);
  });
  it('no new game: only the existing step kinds are used (Mission 24 runs as its city checkpoint: mission24.test.ts)', () => {
    const allowed = ['video', 'talk', 'prime', 'tool', 'replies', 'quiz', 'dialogue', 'swipe', 'ambush', 'receipt', 'summary', 'quickReply', 'visualMatch', 'swap', 'miniMap', 'matchPairs', 'sentenceBuilder'];
    for (const lang of LANGS) for (let n = 19; n <= 23; n++) for (const s of mission(n, lang).steps) expect(allowed, `${lang} M${n}`).toContain(s.kind);
    for (const lang of LANGS) expect(mission(24, lang).steps.map((s) => s.kind), lang).toEqual(['talk', 'cityCheckpoint', 'summary']);
  });
});

describe('all three languages get the same practice, each in its own words', () => {
  it('every step of Missions 19–24 validates in English, French and Spanish', () => {
    for (const lang of LANGS) for (let n = 19; n <= 24; n++) {
      const day = mission(n, lang);
      const ids = new Set(day.items.map((i) => i.id));
      for (const s of day.steps) expect(validatePracticeStep(s, ids, (id) => day.items.find((i) => i.id === id)?.text), `${lang} M${n} ${s.kind}`).toEqual([]);
    }
  });
  it('same steps, rounds and accepted answers in every language', () => {
    const shape = (s: BootcampStep): unknown => {
      if (s.kind === 'quickReply') return [s.kind, s.challenge ?? false, s.rounds.map((r) => [strip(r.promptItemId), Boolean(r.npc), r.situation, r.options.map((o) => [strip(o.itemId), o.correct, Boolean(o.text)])])];
      if (s.kind === 'visualMatch') return [s.kind, s.tiles, s.rounds.map((r) => [r.correct, strip(r.itemId)])];
      if (s.kind === 'swap') return [s.kind, s.rounds.map((r) => [strip(r.itemId), r.cue, r.options.map((o) => [o.correct, o.meaning])])];
      if (s.kind === 'matchPairs') return [s.kind, s.pairs.map((p) => [strip(p.promptItemId), strip(p.answerItemId), p.answerLabel, p.answerGloss])];
      if (s.kind === 'sentenceBuilder') return [s.kind, s.rounds.map((r) => strip(r.itemId))];
      if (s.kind === 'ambush') return [s.kind, s.mode, strip(s.correctItemId), strip(s.wrongItemId)];
      if (s.kind === 'tool') return [s.kind, strip(s.itemId), s.label];
      if (s.kind === 'replies') return [s.kind, strip(s.saidItemId), s.replyIds.map(strip)];
      if (s.kind === 'quiz') return [s.kind, strip(s.itemId), s.wrongIds.map(strip)];
      if (s.kind === 'swipe') return [s.kind, s.itemIds.map(strip)];
      if (s.kind === 'receipt') return [s.kind, s.text];
      return s.kind;
    };
    for (let n = 19; n <= 24; n++) for (const lang of ['fr', 'es'] as const) expect(mission(n, lang).steps.map(shape), `${lang} M${n}`).toEqual(mission(n).steps.map(shape));
  });
  it('sentence-builder chunks are each language\'s own and spell the taught sentence exactly', () => {
    for (let n = 19; n <= 23; n++) for (const lang of LANGS) {
      const day = mission(n, lang);
      for (const s of stepsOf(day, 'sentenceBuilder')) for (const r of s.rounds) expect(r.chunks.join(' '), `${lang} M${n}`).toBe(text(day, strip(r.itemId)));
    }
    // (Mission 20 has no builder since its own pass: mission20.test.ts.)
  });
  it('register: transport and staff are vous / usted; travelers and friends keep the approved tu / tú', () => {
    const said = (n: number, lang: Lang): string[] => {
      const d = mission(n, lang);
      return [
        ...Object.values(d.dialogues).flatMap((dl) => dl.nodes.filter((x) => x.who === 'npc').map((x) => x.en)),
        ...stepsOf(d, 'quickReply').flatMap((s) => s.rounds.flatMap((r) => (r.npc ? [r.npc.en] : []))),
        ...stepsOf(d, 'ambush').map((s) => s.npc.en),
      ].flatMap(words);
    };
    for (const n of [19, 22]) {
      expect(said(n, 'fr').filter((w) => ['tu', 'toi', 'ton', 'ta', 'tes'].includes(w)), `fr M${n}`).toEqual([]);
      expect(said(n, 'es').filter((w) => ['tú', 'tu', 'tus', 'te', 'tienes', 'quieres', 'vas'].includes(w)), `es M${n}`).toEqual([]);
    }
    for (const n of [20, 21, 23]) {
      expect(said(n, 'fr').filter((w) => w === 'tu').length, `fr M${n}`).toBeGreaterThan(0);
      expect(said(n, 'fr').filter((w) => ['vous', 'votre', 'vos'].includes(w)), `fr M${n}`).toEqual([]);
      expect(said(n, 'es').filter((w) => ['usted'].includes(w)), `es M${n}`).toEqual([]);
    }
  });
  it('no closing review deck: Missions 19–23 retrieve instead of re-reading (their own passes: mission19.test.ts … mission23.test.ts)', () => {
    for (let n = 19; n <= 23; n++) for (const lang of LANGS) expect(reviewed(mission(n, lang)), `${lang} M${n}`).toEqual([]);
  });
  it('no meaning quiz is left: every line that was tested twice is now drilled once and then USED', () => {
    for (let n = 19; n <= 23; n++) for (const lang of LANGS) expect(stepsOf(mission(n, lang), 'quiz'), `${lang} M${n}`).toHaveLength(0);
    // (Mission 19 has its own pass since — no listening drill: its staff lines are cards and boards, mission19.test.ts.)
    // The lines that used to be re-tested are now prompts the learner answers.
    const prompts = (n: number): string[] => stepsOf(mission(n), 'quickReply').flatMap((s) => s.rounds.map((r) => strip(r.promptItemId) || r.npc?.en || ''));
    expect(prompts(23)).toContain('reply.opin.why');
    // (Missions 20–23 have no listening drill since their own passes: mission20.test.ts … mission23.test.ts — the friend's whole line is the prompt.)
    for (let n = 20; n <= 23; n++) expect(stepsOf(mission(n), 'replies'), `M${n}`).toHaveLength(0);
  });
  // (Missions 19–23 end on their own no-help runs — five tools for Mission 23 — pinned in mission19.test.ts … mission23.test.ts.)
  it('no grammar lecture: nothing the new steps show names a tense, a verb or a part of speech', () => {
    for (let n = 19; n <= 24; n++) {
      const copy = JSON.stringify(mission(n).steps.filter((s) => s.kind !== 'tool' && s.kind !== 'talk').map((s) => ('label' in s ? s.label : s.kind === 'receipt' ? s.text : s.kind === 'swap' ? s.rounds.map((r) => r.cue) : s.kind === 'quickReply' ? s.rounds.map((r) => r.situation) : null)));
      expect(copy, `M${n}`).not.toMatch(/\b(verb|noun|tense|past simple|future tense|conjugat|adjective|adverb|grammar)\b|פועל|דקדוק|זמן עבר|זמן עתיד|שם תואר/i);
    }
  });
});

/* ── Mission 20 — Past & Recent Events: its own pass since (yesterday's story) — mission20.test.ts ── */

/* ── Mission 21 — Future Travel & Plans: its own pass since (the next trip, MY NEXT TRIP) — mission21.test.ts ── */

/* ── Mission 22 — Fixing Problems: its own pass since (notice → explain → fix, 🧰 FIX IT) — mission22.test.ts ── */

/* ── Mission 23 — Opinions, Feelings & Reactions: its own pass since (a real decision, 🎟️ PICK A TOUR) — mission23.test.ts ── */

/* ── Mission 24 — CHECKPOINT: City & Conversation: its own pass since (an adaptive city checkpoint — scan, quick fix, four stops, city mix, final fix, city ready) — mission24.test.ts ── */
