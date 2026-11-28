import { fileURLToPath } from 'node:url';
import { cinematicTranscript } from './exportDialogue.js';
import { describe, expect, it } from 'vitest';
import { BOOTCAMP_PLAN } from './plan.js';
import { fillFrame, isHelpToolId, validatePracticeStep } from './practiceEngines.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { learnedBefore } from './priorLearning.js';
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
const kinds = (day: BootcampDayContent): string[] => day.steps.map((s) => (s.kind === 'ambush' ? `ambush:${s.mode}` : (s.kind === 'quickReply' || s.kind === 'visualMatch') && s.challenge ? `${s.kind}:speed` : s.kind));
const text = (day: BootcampDayContent, id: string): string => day.items.find((i) => strip(i.id) === id)!.text;
const reviewed = (day: BootcampDayContent): string[] => stepsOf(day, 'swipe').flatMap((s) => s.itemIds.map(strip));

/* ── vocabulary: what a learner has met ──────────────────────────────────────────────────────── */

const PROPER = new Set(['cohen', 'mama', 'rosa', 'vietnam', 'hanoi', 'hanoï', 'hanói', 'thailand', 'thaïlande', 'tailandia', 'argentina', 'argentine', 'israel', 'israël']);
const words = (s: string): string[] => s.toLowerCase().replace(/[’`]/g, "'").split(/[^\p{L}']+/u).map((w) => w.replace(/^'+|'+$/g, '')).filter((w) => w && !PROPER.has(w));
/** Every target-language line a mission puts in front of the learner. A recovery challenge is left
 *  out by default (it may be beyond the learner); `withRecovery` includes it, `skipChallenge` leaves
 *  out the speed chain and the recovery challenge so they can be checked against the rest. */
function lines(day: BootcampDayContent, opts: { skipFinals?: boolean } = {}): string[] {
  const out: string[] = day.items.map((i) => i.text);
  // The conversation's guaranteed path only: a branch the learner can skip (a miss, a recovery move) is
  // optional exposure — it never makes a word "met" for a later mission.
  for (const d of Object.values(day.dialogues)) for (const l of cinematicTranscript(d)) out.push(l.en);
  for (const s of day.steps) {
    if (s.kind === 'prime') out.push(...s.words.map((w) => w.text));
    if (s.kind === 'ambush' && s.mode !== 'recovery') out.push(s.npc.en);
    if (s.kind === 'quickReply' && !(opts.skipFinals && s.challenge)) for (const r of s.rounds) { if (r.npc) out.push(r.npc.en); for (const o of r.options) if (o.text) out.push(o.text); }
    if (s.kind === 'visualMatch' || s.kind === 'miniMap') out.push(...s.rounds.map((r) => r.audio.en));
    if (s.kind === 'swap') for (const r of s.rounds) for (const o of r.options) out.push(fillFrame(r.frame, o.slot));
    if (s.kind === 'matchPairs') for (const p of s.pairs) if (p.answerText) out.push(p.answerText);
    if (s.kind === 'sentenceBuilder') for (const r of s.rounds) out.push(r.chunks.join(' '));
  }
  return out;
}
const vocabulary = (lang: Lang, upTo: number, skipFinalsOfLast = false): Set<string> =>
  new Set(Array.from({ length: upTo }, (_, i) => lines(mission(i + 1, lang), { skipFinals: skipFinalsOfLast && i + 1 === upTo })).flat().flatMap(words));
const unknownIn = (said: string[], known: Set<string>): string[] => [...new Set(said.flatMap(words).filter((w) => !known.has(w)))];

/* ── scope ───────────────────────────────────────────────────────────────────────────────────── */

describe('scope: only the Practice of Missions 19–24 changed', () => {
  it('Missions 01–23 have their own passes (mission01.test.ts … mission23.test.ts)', async () => {
    const { existsSync } = await import('node:fs');
    for (let n = 1; n <= 23; n++) expect(existsSync(fileURLToPath(new URL(`./mission${String(n).padStart(2, '0')}.test.ts`, import.meta.url))), `M${n}`).toBe(true);
  });
  // (Mission 23 — its dialogue, opening, practice and sentences — has its own pass since: mission23.test.ts.)
  it('nothing was retired in this pass: the archive still holds the same seven sentences (plus those the later Mission 03, 05 and 06 passes retired)', () => {
    for (const lang of LANGS) expect(RETIRED_SENTENCES[lang].filter((r) => !M15_PASS_RETIRED.includes(r.id.slice(3)) && r.retiredFrom !== 'coffee-shop' && r.retiredFrom !== 'directions' && r.retiredFrom !== 'airport-border' && r.retiredFrom !== 'taxi' && r.retiredFrom !== 'shopping' && r.retiredFrom !== 'hobbies-free-time' && r.retiredFrom !== 'public-transport' && r.retiredFrom !== 'past-events' && r.retiredFrom !== 'opinions-reactions' && r.retiredFrom !== 'future-plans' && r.retiredFrom !== 'fixing-problems' && !['reply.super.over-there', 'reply.super.sold-out'].includes(r.id.slice(3)) && !['reply.hotel.sign-here', 'reply.hotel.second-floor'].includes(r.id.slice(3))), lang).toHaveLength(7);
    expect(RETIRED_SENTENCES.en.some((r) => r.retiredFrom !== 'public-transport' && r.retiredFrom !== 'past-events' && r.retiredFrom !== 'future-plans' && r.retiredFrom !== 'fixing-problems' && r.retiredFrom !== 'opinions-reactions' && /trans\.|past\.|future\.|fix\.|opin\./.test(r.id))).toBe(false); // (the Mission 19 pass archived four: mission19.test.ts; the Mission 20 pass one: mission20.test.ts; the Mission 21 pass seven: mission21.test.ts; the Mission 22 pass six: mission22.test.ts)
  });
  it('mission order, ids and registry keys are unchanged', () => {
    expect(BOOTCAMP_PLAN.slice(18, 24).map((m) => `${m.id}:${m.day}`)).toEqual(['public-transport:18', 'past-events:34', 'future-plans:35', 'fixing-problems:24', 'opinions-reactions:36', 'city-day-checkpoint:23']);
    expect(BOOTCAMP_PLAN).toHaveLength(30);
  });
  it('no new game: only the existing step kinds are used', () => {
    const allowed = ['video', 'talk', 'prime', 'tool', 'replies', 'quiz', 'dialogue', 'swipe', 'ambush', 'receipt', 'summary', 'quickReply', 'visualMatch', 'swap', 'miniMap', 'matchPairs', 'sentenceBuilder'];
    for (const lang of LANGS) for (let n = 19; n <= 24; n++) for (const s of mission(n, lang).steps) expect(allowed, `${lang} M${n}`).toContain(s.kind);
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

/* ── Mission 24 — the checkpoint ─────────────────────────────────────────────────────────────── */

describe('Mission 24 — CHECKPOINT: City & Conversation', () => {
  const day = mission(24);
  const screens = (d: BootcampDayContent) => Object.values(d.dialogues).flatMap((dl) => dl.nodes.filter((n) => n.choices?.length).map((n) => ({ scene: dl.id, node: n })));

  it('it proves, it does not teach: no key sentence, no listening drill, no quiz, no review — ONE context card, for the one word no earlier mission guarantees', () => {
    expect(kinds(day)).toEqual(['talk', 'dialogue', 'receipt', 'ambush:speed', 'receipt', 'prime', 'dialogue', 'receipt', 'dialogue', 'receipt', 'dialogue', 'receipt', 'receipt', 'summary']);
    for (const lang of LANGS) {
      for (const s of mission(24, lang).steps) expect(['tool', 'replies', 'quiz', 'swipe'], lang).not.toContain(s.kind);
      const primes = stepsOf(mission(24, lang), 'prime');
      expect(primes.flatMap((p) => p.words.map((w) => [w.key, w.text, w.line])), lang).toEqual([['opin.line.you-should', { en: 'You should take the boat tour.', fr: 'Vous devriez faire le tour en bateau.', es: 'Debería hacer el paseo en barco.' }[lang], true]]);
    }
  });
  it('one day in a city, four cold scenes — station, a local, a meal that goes wrong, a traveler — with no translation before answering', () => {
    for (const lang of LANGS) {
      const d = mission(24, lang);
      expect(Object.keys(d.dialogues), lang).toEqual(['cold-transport', 'cold-chat', 'cold-problem', 'cold-hostel']);
      for (const dl of Object.values(d.dialogues)) { expect(dl.cold, `${lang} ${dl.id}`).toBe(true); expect(dl.nodes[0]!.who, `${lang} ${dl.id}`).toBe('npc'); }
    }
  });
  it('real decisions: sixteen screens, each with the line that fits and a real line from another moment — and no one-button screen', () => {
    for (const lang of LANGS) {
      const all = screens(mission(24, lang));
      expect(all, lang).toHaveLength(16);
      for (const { node } of all) {
        expect(node.choices!.some((c) => c.correct) && node.choices!.some((c) => !c.correct), `${lang} ${node.id}`).toBe(true);
        expect(node.choices!.length, lang).toBeLessThanOrEqual(3);
      }
    }
    const earlier = new Set(Array.from({ length: 23 }, (_, i) => mission(i + 1).items.map((x) => x.text)).flat());
    for (const { node } of screens(day)) for (const c of node.choices!.filter((x) => !x.correct)) expect(earlier.has(c.en), c.en).toBe(true); // never nonsense
  });
  it('past, future and opinion are really integrated — and the wrong option is often the same idea in the wrong time', () => {
    const said = new Set(screens(day).flatMap(({ node }) => node.choices!.filter((c) => c.correct).map((c) => strip(c.itemId))));
    for (const id of ['phrase.past.i-went', 'phrase.past.it-was-great', 'phrase.future.going-to-vietnam', 'phrase.future.ill-be-there', 'phrase.future.where-next', 'phrase.opin.i-think-expensive', 'phrase.opin.not-sure']) expect(said.has(id), id).toBe(true);
    const hostel = day.dialogues['cold-hostel']!.nodes.filter((n) => n.choices?.length);
    const pick = (i: number): string[] => hostel[i]!.choices!.map((c) => `${c.correct ? '✓' : '✗'} ${strip(c.itemId)}`);
    expect(pick(0).slice(0, 2)).toEqual(['✓ phrase.past.i-went', '✗ phrase.future.going-to-vietnam']); // "where were you?" ≠ "where are you going?"
    expect(pick(2)).toEqual(['✓ phrase.future.going-to-vietnam', '✗ phrase.past.i-went']);
  });
  it('"You should take the boat tour." — NO earlier mission guarantees "should": Mission 24 meets it itself, on a card, before the chat', () => {
    // Mission 11 once carried an invented extra line ("You should try the old town.") so that this line
    // would count as recombination. That was manufactured prior learning and is gone: a later mission's
    // need never justifies inserting language into an earlier one — nor does an optional branch the learner
    // can skip (Mission 15's "…anything else I should know?" is optional exposure, never prior learning).
    const should: Record<Lang, string> = { en: 'should', fr: 'devriez', es: 'debería' };
    const opening: Record<Lang, RegExp> = { en: /^You should \w+/, fr: /^Vous devriez \w+/, es: /^Debería \w+/ };
    for (const lang of LANGS) {
      expect(JSON.stringify(mission(11, lang)), lang).not.toMatch(/you-should-try|You should try|Vous devriez|Debería/);
      expect(learnedBefore(lang, 24).words.has(should[lang]), `${lang} “${should[lang]}” is not verified prior learning`).toBe(false);
      expect(learnedBefore(lang, 25).words.has(should[lang]), `${lang} “${should[lang]}” is learned once Mission 24 shows it`).toBe(true);
      const d = mission(24, lang);
      const card = d.steps.findIndex((x) => x.kind === 'prime');
      expect(card, lang).toBe(d.steps.findIndex((x) => x.kind === 'dialogue' && x.dialogueId === 'cold-chat') - 1); // right before the chat
      expect((d.steps[card] as Extract<BootcampStep, { kind: 'prime' }>).words[0]!.meaning.en).toBe('You should take the boat tour. (a recommendation: it’s a good idea for you)');
      const local = mission(24, lang).dialogues['cold-chat']!.nodes.filter((n) => n.who === 'npc' && !n.slow).map((n) => n.en);
      expect(local.some((l) => opening[lang].test(l)), lang).toBe(true);
    }
    expect(mission(24).dialogues['cold-chat']!.nodes.find((n) => /^You should take/.test(n.en))!.en).toBe("You should take the boat tour. It's fifty euros.");
  });
  it('Mission 22 is in the day: the wrong dish arrives and is sorted out', () => {
    expect(day.dialogues['cold-problem']!.nodes.filter((n) => n.choices?.length).map((n) => strip(n.choices!.find((c) => c.correct)!.itemId))).toEqual(['phrase.fix.not-ordered', 'phrase.fix.i-ordered', 'phrase.fix.no-problem-thanks']);
  });
  it('a miss is never passed over: the question is asked again, slowly, and the same decision comes back', () => {
    for (const lang of LANGS) for (const dl of Object.values(mission(24, lang).dialogues)) {
      const byId = new Map(dl.nodes.map((n) => [n.id, n]));
      for (const n of dl.nodes) for (const c of n.choices ?? []) {
        if (c.correct) continue;
        const beat = byId.get(c.next)!;
        expect([beat.who, beat.slow, beat.next], `${lang} ${dl.id}/${n.id}`).toEqual(['npc', true, n.id]);
      }
    }
  });
  it('recovery is success — three offers, on fast lines; the speaker then says it again in known words', () => {
    for (const lang of LANGS) {
      const d = mission(24, lang);
      const tools = screens(d).flatMap(({ scene, node }) => node.choices!.filter((c) => isHelpToolId(c.itemId)).map((c) => ({ scene, node, c })));
      expect(tools.map((x) => `${x.scene}:${strip(x.c.itemId)}`), lang).toEqual(['cold-transport:phrase.recovery.slowly', 'cold-problem:phrase.recovery.repeat', 'cold-hostel:phrase.recovery.slowly']);
      for (const { scene, node, c } of tools) {
        expect(c.correct, lang).toBe(true);
        const again = d.dialogues[scene]!.nodes.find((n) => n.id === c.next)!;
        expect([again.who, again.slow, again.next], `${lang} ${scene}`).toEqual(['npc', true, node.id]);
        expect(d.dialogues[scene]!.nodes.find((n) => n.next === node.id && !n.slow)!.fast, `${lang} ${scene}`).toBe(true);
      }
    }
  });
  it('STRICT — zero new target-language vocabulary outside its one card: every other word was met on the guaranteed path of Missions 01–23', () => {
    // "should" / "devriez" / "debería" is the ONLY word no earlier mission guarantees (an optional branch never
    // counts) — and Mission 24's own card shows it before the chat that uses it.
    const NEW: Record<Lang, string[]> = { en: ['should'], fr: ['devriez'], es: ['debería'] };
    for (const lang of LANGS) {
      const d = mission(24, lang);
      const said = lines({ ...d, steps: d.steps.filter((x) => x.kind !== 'prime') });
      expect(unknownIn(said, vocabulary(lang, 23)), lang).toEqual(NEW[lang]);
      const card = stepsOf(d, 'prime').flatMap((p) => p.words.map((w) => w.text));
      expect(unknownIn(said, new Set([...vocabulary(lang, 23), ...card.flatMap(words)])), lang).toEqual([]);
    }
  });
  it('every learner line is a sentence an earlier mission taught, with the same id and the same wording', () => {
    for (const lang of LANGS) {
      const before = new Map(Array.from({ length: 23 }, (_, i) => mission(i + 1, lang).items.map((x): [string, string] => [x.id, x.text])).flat());
      for (const i of mission(24, lang).items) expect(before.get(i.id), `${lang} ${i.id}`).toBe(i.text);
    }
  });
  it('one speed-listening moment — a correction on the platform — honestly labelled, with no tool badge', () => {
    for (const lang of LANGS) {
      const ambushes = stepsOf(mission(24, lang), 'ambush');
      expect(ambushes, lang).toHaveLength(1);
      expect(ambushes[0]!.mode, lang).toBe('speed');
      expect(isHelpToolId(ambushes[0]!.correctItemId) || isHelpToolId(ambushes[0]!.wrongItemId), lang).toBe(false);
    }
    expect(strip(stepsOf(day, 'ambush')[0]!.correctItemId)).toBe('reply.trans.wrong-way');
  });
  it('the three languages are the same checkpoint: same scenes, same turns, same decisions', () => {
    const shape = (d: BootcampDayContent) => Object.values(d.dialogues).map((dl) => [dl.id, dl.nodes.map((n) => [n.id, n.who, n.next ?? null, n.fast ?? false, n.slow ?? false, (n.choices ?? []).map((c) => [strip(c.itemId), c.correct, c.next])])]);
    for (const lang of ['fr', 'es'] as const) expect(shape(mission(24, lang)), lang).toEqual(shape(day));
  });
  it('the closing proof says what was done — and teaches nothing after it', () => {
    const last = day.steps.slice(-2);
    expect(last.map((s) => s.kind)).toEqual(['receipt', 'summary']);
    expect(last[0]!.kind === 'receipt' && last[0]!.text.en).toMatch(/station.*local.*problem solved.*what you did.*where you go next.*did not freeze/);
  });
});
