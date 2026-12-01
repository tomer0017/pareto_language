import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildSentenceDeck } from '../core/flashcards.js';
import { LEGACY_ALIASES, canonicalSentenceId, sentenceCatalog } from '../core/phraseGroups.js';
import { practicedIds } from '../core/review.js';
import { BOOTCAMP_PLAN } from './plan.js';
import { fillFrame, isHelpToolId, validatePracticeStep } from './practiceEngines.js';
import { cinematicTranscript } from './exportDialogue.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { RETIRED_SENTENCES } from './retired.js';
import type { BootcampDayContent, BootcampDialogue, BootcampStep, DialogueNodeB } from './types.js';

/** Sentences the Mission 15 pass archived (it has its own test: mission15.test.ts). */
const M15_PASS_RETIRED = ['phrase.diet.is-spicy', 'reply.diet.let-me-check', 'reply.diet.make-without', 'reply.diet.contains-nuts', 'reply.diet.not-spicy', 'reply.diet.anything-else-allergic'];

/**
 * Practice depth — Missions 25–30 (Mastery): prove the promise.
 *   25–27 still teach, with less scaffolding: one drill of each question, then answering in context.
 *   28–30 teach nothing: no key sentences, word intro, quiz, review or translation before the answer.
 *         28 is heard only; 29 is one evening; 30 is one whole day.
 * Difficulty comes from speed and recombination — never from a word the learner has not met (a guard
 * per language enforces it). Everything this pass was NOT allowed to touch — Missions 01–24 and the
 * conversations of 25–27 — is fingerprinted.
 */
const LANGS = ['en', 'fr', 'es'] as const;
type Lang = (typeof LANGS)[number];
/** Mission 30, fingerprinted after its own pass (mission30.test.ts). */
const M30 = { en: 'dd8ed81f', fr: 'df8fe67c', es: 'adb168be' }; // Mission 30 re-pinned after its own pass (mission30.test.ts).
const strip = (id: string | undefined): string => (id ?? '').replace(/^[a-z]{2}\./, '');
const mission = (n: number, lang: Lang = 'en'): BootcampDayContent => MISSIONS_BY_LANG[lang]![BOOTCAMP_PLAN[n - 1]!.day]!;
const stepsOf = <K extends BootcampStep['kind']>(day: BootcampDayContent, kind: K): Extract<BootcampStep, { kind: K }>[] =>
  day.steps.filter((s): s is Extract<BootcampStep, { kind: K }> => s.kind === kind);
const kinds = (day: BootcampDayContent): string[] => day.steps.map((s) => (s.kind === 'ambush' ? `ambush:${s.mode}` : s.kind === 'quickReply' && s.challenge ? 'quickReply:speed' : s.kind));
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const rush = (day: BootcampDayContent) => stepsOf(day, 'quickReply').find((s) => s.challenge)!;
const reviewed = (day: BootcampDayContent): string[] => stepsOf(day, 'swipe').flatMap((s) => s.itemIds.map(strip));

/* ── conversations: decisions, recovery, pace ────────────────────────────────────────────────── */

/** The scenes a mission plays: its dialogue steps — or, for an adaptive checkpoint (Mission 10) and for the performances
 *  (Mission 28's No Subtitles, Mission 29's Dress Rehearsal), the scenes its one step runs. */
const runsOwnScenes = (day: BootcampDayContent): boolean => day.steps.some((s) => s.kind === 'checkpoint' || s.kind === 'cityCheckpoint' || s.kind === 'noSubtitles' || s.kind === 'rehearsal');
const runsPerformance = (day: BootcampDayContent): boolean => day.steps.some((s) => s.kind === 'noSubtitles' || s.kind === 'rehearsal');
const scenes = (day: BootcampDayContent): BootcampDialogue[] => (runsOwnScenes(day) ? Object.values(day.dialogues) : stepsOf(day, 'dialogue').map((s) => day.dialogues[s.dialogueId]!));
const screens = (d: BootcampDialogue): DialogueNodeB[] => d.nodes.filter((n) => n.who === 'you' && (n.choices?.length ?? 0) > 0);
const isTool = (id: string | undefined): boolean => isHelpToolId(id);
const withRecovery = (day: BootcampDayContent): string[] => scenes(day).flatMap((d) => screens(d).filter((n) => n.choices!.some((c) => isTool(c.itemId))).map((n) => `${d.id}:${strip(n.choices!.find((c) => isTool(c.itemId))!.itemId)}`));
const node = (d: BootcampDialogue, id: string): DialogueNodeB => d.nodes.find((n) => n.id === id)!;
const translatedBeforeAnswer = (day: BootcampDayContent): number =>
  scenes(day).filter((d) => !d.cold).reduce((n, d) => n + d.nodes.filter((x) => x.who === 'npc' && !x.end).length, 0);

/* ── vocabulary: what a learner has met ──────────────────────────────────────────────────────── */

const PROPER = new Set(['cohen', 'mama', 'rosa', 'vietnam', 'hanoi', 'hanoï', 'hanói', 'thailand', 'thaïlande', 'tailandia', 'argentina', 'argentine', 'israel', 'israël']);
const words = (s: string): string[] => s.toLowerCase().replace(/[’`]/g, "'").split(/[^\p{L}']+/u).map((w) => w.replace(/^'+|'+$/g, '')).filter((w) => w && !PROPER.has(w));
/** Every target-language line a mission puts in front of the learner (a recovery challenge included:
 *  in this phase even the line that is "too fast" must be made of known words). */
function lines(day: BootcampDayContent, opts: { skipFinals?: boolean } = {}): string[] {
  const out: string[] = day.items.map((i) => i.text);
  for (const d of Object.values(day.dialogues)) for (const n of d.nodes) { if (n.en) out.push(n.en); for (const c of n.choices ?? []) out.push(c.en); }
  for (const s of day.steps) {
    if (s.kind === 'prime') out.push(...s.words.map((w) => w.text));
    if (s.kind === 'ambush' && !opts.skipFinals) out.push(s.npc.en);
    if (s.kind === 'quickReply' && !(opts.skipFinals && s.challenge)) for (const r of s.rounds) { if (r.npc) out.push(r.npc.en); for (const o of r.options) if (o.text) out.push(o.text); }
    if (s.kind === 'visualMatch' || s.kind === 'miniMap') out.push(...s.rounds.map((r) => r.audio.en));
    if (s.kind === 'swap') for (const r of s.rounds) for (const o of r.options) out.push(fillFrame(r.frame, o.slot));
    if (s.kind === 'matchPairs') for (const p of s.pairs) if (p.answerText) out.push(p.answerText);
    if (s.kind === 'sentenceBuilder') for (const r of s.rounds) out.push(r.chunks.join(' '));
    if (s.kind === 'noSubtitles' || s.kind === 'rehearsal') {
      for (const t of [...s.plan.turns, ...s.plan.mix]) out.push(t.line.en, ...t.options.map((o) => o.text));
      out.push(...s.plan.scenes.map((x) => x.closing.en));
    }
  }
  return out;
}
/** Words met up to and including mission `upTo`. Missions 01–24 keep their own (earlier) guards, so
 *  their recovery challenges — which may be beyond the learner — are left out of what counts as known. */
const vocabulary = (lang: Lang, upTo: number, skipFinalsOfLast = false): Set<string> =>
  new Set(Array.from({ length: upTo }, (_, i) => {
    const day = mission(i + 1, lang);
    const all = lines(day, { skipFinals: skipFinalsOfLast && i + 1 === upTo });
    const beyond = i + 1 <= 24 ? new Set(stepsOf(day, 'ambush').filter((s) => s.mode !== 'speed').map((s) => s.npc.en)) : new Set<string>();
    return all.filter((l) => !beyond.has(l));
  }).flat().flatMap(words));
/**
 * Words a checkpoint asks before any earlier mission taught them — tracked, never faked: each is a
 * job for that mission's own pass (teach or review it before testing it). Mission 29's taxi asks
 * "¿Es su primera vez en la ciudad?"; "ciudad" used to come only from Mission 07's off-conversation
 * small talk, which Mission 07 no longer teaches. Mission 29's pass decided it (mission29.test.ts): it is NOT taught —
 * "en la ciudad" is a declared contextual wrapper; the answer depends on "su primera vez", which is verified prior.
 */
const NOT_YET_TAUGHT: Record<Lang, Partial<Record<number, string[]>>> = { en: {}, fr: {}, es: { 29: ['ciudad'] } };
const unknownIn = (said: string[], known: Set<string>): string[] => [...new Set(said.flatMap(words).filter((w) => !known.has(w)))];
const allCopy = (day: BootcampDayContent): string => JSON.stringify(day);

/* ── scope ───────────────────────────────────────────────────────────────────────────────────── */

describe('scope: only Missions 25–30 changed', () => {
  const print = (f: (lang: Lang) => unknown): Record<Lang, string> => ({ en: fnv(JSON.stringify(f('en'))), fr: fnv(JSON.stringify(f('fr'))), es: fnv(JSON.stringify(f('es'))) });

  it('Missions 08–29 are pinned by their own passes since (mission08.test.ts … mission29.test.ts; Mission 24 its "should" card — practiceCity.test.ts)', async () => {
    const { existsSync } = await import('node:fs');
    const { fileURLToPath } = await import('node:url');
    for (const n of [...Array.from({ length: 16 }, (_, i) => i + 8), 25, 26, 27, 28, 29]) expect(existsSync(fileURLToPath(new URL(`./mission${String(n).padStart(2, '0')}.test.ts`, import.meta.url))), `M${n}`).toBe(true);
  });
  // Missions 25–30 have their own passes since (mission25.test.ts … mission30.test.ts): their conversations are pinned word for word there.
  it('Mission 30 is byte-for-byte unchanged (re-pinned after its own pass: mission30.test.ts)', () => {
    expect(print((l) => BOOTCAMP_PLAN.slice(29).map((m) => MISSIONS_BY_LANG[l]![m.day]!))).toEqual(M30);
  });
  it('mission order, ids and registry keys are unchanged', () => {
    expect(BOOTCAMP_PLAN.slice(24).map((m) => `${m.id}:${m.day}`)).toEqual(['lost-stolen-police:37', 'pharmacy-health:25', 'emergency:26', 'no-subtitles:27', 'dress-rehearsal:28', 'complete-day-abroad:29']);
    expect(BOOTCAMP_PLAN).toHaveLength(30);
    for (const lang of LANGS) expect(Object.keys(MISSIONS_BY_LANG[lang]!).map(Number).sort((a, b) => a - b), lang).toEqual(BOOTCAMP_PLAN.map((m) => m.day).sort((a, b) => a - b));
  });
  it('titles and opening cards of the teaching missions (25–27) are what they were', () => {
    expect([25, 26, 27].map((n) => mission(n).steps[0]).map((s) => (s!.kind === 'talk' ? s!.title.en : ''))).toEqual(['Mission 25: Lost / Stolen / Police', 'Mission 26: Pharmacy & Health', 'Mission 27: Emergency']);
    expect([28, 29, 30].map((n) => mission(n).title.en)).toEqual(['No Subtitles', 'Dress Rehearsal: Full Evening', 'A Complete Day Abroad Alone']);
  });
  it('no new game: only the existing step kinds are used (the one performance step of Missions 28, 29 and 30 has its own pass since — mission28.test.ts, mission29.test.ts, mission30.test.ts)', () => {
    const allowed = ['video', 'talk', 'prime', 'tool', 'replies', 'quiz', 'dialogue', 'swipe', 'ambush', 'receipt', 'summary', 'quickReply', 'visualMatch', 'swap', 'miniMap', 'matchPairs', 'sentenceBuilder'];
    for (const lang of LANGS) for (const n of [25, 26, 27]) for (const s of mission(n, lang).steps) expect(allowed, `${lang} M${n}`).toContain(s.kind);
    for (const lang of LANGS) expect(kinds(mission(28, lang)), lang).toEqual(['talk', 'noSubtitles', 'video', 'summary']);
    for (const lang of LANGS) expect(kinds(mission(29, lang)), lang).toEqual(['talk', 'rehearsal', 'video', 'summary']);
    // Mission 30 plays its day on the same rehearsal step (no new game) and ends on the finale summary.
    for (const lang of LANGS) expect(kinds(mission(30, lang)), lang).toEqual(['talk', 'rehearsal', 'video', 'summary']);
  });
  it('archived sentences stay archived: the archive still holds the same seven (plus the Mission 03 pass\'s three), none of them back in a mission', () => {
    for (const lang of LANGS) {
      expect(RETIRED_SENTENCES[lang].filter((r) => !M15_PASS_RETIRED.includes(r.id.slice(3)) && r.retiredFrom !== 'coffee-shop' && r.retiredFrom !== 'directions' && r.retiredFrom !== 'airport-border' && r.retiredFrom !== 'taxi' && r.retiredFrom !== 'public-transport' && r.retiredFrom !== 'past-events' && r.retiredFrom !== 'future-plans' && r.retiredFrom !== 'fixing-problems' && r.retiredFrom !== 'opinions-reactions' && r.retiredFrom !== 'lost-stolen-police' && r.retiredFrom !== 'pharmacy-health' && r.retiredFrom !== 'emergency' && r.retiredFrom !== 'shopping' && r.retiredFrom !== 'hobbies-free-time' && !['reply.super.over-there', 'reply.super.sold-out'].includes(r.id.slice(3)) && !['reply.hotel.sign-here', 'reply.hotel.second-floor'].includes(r.id.slice(3))), lang).toHaveLength(7);
      expect(RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'airport-border').map((r) => r.id.slice(3)), lang).toEqual(['reply.border.passport-please']);
      expect(RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'taxi').map((r) => r.id.slice(3)), lang).toEqual(['reply.taxi.first-visit']);
      expect(RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'shopping').map((r) => r.id.slice(3)), lang).toEqual(['reply.shop.out-of-stock', 'reply.shop.on-sale', 'reply.shop.anything-else']);
      expect(RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'directions').map((r) => r.id.slice(3)), lang).toEqual(['reply.dir.left', 'reply.dir.right', 'phrase.dir.how-do-i-get']);
      expect(RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'coffee-shop').map((r) => r.id.slice(3)), lang).toEqual(['phrase.coffee.to-go', 'reply.coffee.hot-or-iced', 'reply.coffee.here-or-to-go']);
      const live = new Set(BOOTCAMP_PLAN.flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items.map((i) => i.id)));
      for (const r of RETIRED_SENTENCES[lang]) expect(live.has(r.id), r.id).toBe(false);
    }
  });
  it('the three Extended sentences the old Dress Rehearsal borrowed are out of the Core — items, conversations, practice', () => {
    const gone = ['phrase.rest.table-for-two', 'phrase.rest.bill-please', 'phrase.pay.by-card'];
    for (const lang of LANGS) {
      const core = JSON.stringify(BOOTCAMP_PLAN.map((m) => MISSIONS_BY_LANG[lang]![m.day]!));
      for (const id of gone) expect(core.includes(`${lang}.${id}"`), `${lang} ${id}`).toBe(false);
      // Practice already stored under the duplicate id still counts for the Core sentence.
      expect(canonicalSentenceId(lang, `${lang}.phrase.rest.table-for-two`)).toBe(`${lang}.phrase.rest.table-two`);
    }
    expect(JSON.stringify(mission(29))).not.toMatch(/Could we have the bill|I'll pay by card/);
  });
});

describe('production freeze: a time or place jump is a cue — shown, never spoken', () => {
  /** "…label…" — a jump in time or place written between dots (not a mere pause such as "Straight… then… left…"). */
  const LABEL = /…\s*(Later|At the checkout|Plus tard|À la caisse|Más tarde|En la caja|אחר כך|בקופה)\s*…/u;
  /** Everything the app hands to text-to-speech for a mission. */
  const speech = (day: BootcampDayContent): string[] => [
    ...Object.values(day.dialogues).flatMap((d) => d.nodes.flatMap((n) => [n.en, ...(n.choices ?? []).map((c) => c.en)])),
    ...day.steps.flatMap((s) => (s.kind === 'quickReply' ? s.rounds.flatMap((r) => [r.npc?.en ?? '', ...r.options.map((o) => o.text ?? '')]) : s.kind === 'ambush' ? [s.npc.en] : s.kind === 'visualMatch' || s.kind === 'miniMap' ? s.rounds.map((r) => r.audio.en) : [])),
    ...day.items.map((i) => i.text),
  ].filter(Boolean);

  it('the eight cues of the Core, exactly where the conversation jumps (Mission 18\'s two on its checkpoint turns)', () => {
    const cues = (lang: Lang): string[] => BOOTCAMP_PLAN.flatMap((m, i) => stepsOf(MISSIONS_BY_LANG[lang]![m.day]!, 'dialogue').flatMap((s, k) =>
      MISSIONS_BY_LANG[lang]![m.day]!.dialogues[s.dialogueId]!.nodes.filter((n) => n.cue).map((n) => `M${i + 1} scene ${k + 1} ${n.id}: [${n.cue!.en}] ${n.en}`)));
    expect(cues('en')).toEqual([
      'M14 scene 1 n5b: [Later…] Is everything okay?',
      'M17 scene 1 n3: [At the checkout…] Hi! Is that everything?',
      "M22 scene 1 n5b: [Later…] Here's your bill.",
    ]);
    // Mission 18 is an adaptive checkpoint since its own pass (mission18.test.ts): its two cues are on its turns.
    const m18 = stepsOf(MISSIONS_BY_LANG.en![BOOTCAMP_PLAN[17]!.day]!, 'checkpoint')[0]!.plan.turns.filter((t) => t.sceneCue).map((t) => `M18 ${t.id}: [${t.sceneCue!.en}] ${t.cue.en}`);
    expect(m18).toEqual(['M18 shop.everything: [At the checkout…] Hi! Is that everything?', 'M18 dinner.okay: [Later…] Is everything okay?']);
    // Mission 28 plays its scenes in its own No Subtitles step since its pass (mission28.test.ts): its cue is on its turn.
    const m28 = stepsOf(mission(28), 'noSubtitles')[0]!.plan.turns.filter((t) => t.cue).map((t) => `M28 ${t.id}: [${t.cue!.en}] ${t.line.en}`);
    expect(m28).toEqual(['M28 okay: [Later…] Is everything okay?']);
    // So does Mission 29 since its pass (mission29.test.ts): one cue, on the payment's first turn.
    const m29 = stepsOf(mission(29), 'rehearsal')[0]!.plan.turns.filter((t) => t.cue).map((t) => `M29 ${t.id}: [${t.cue!.en}] ${t.line.en}`);
    expect(m29).toEqual(['M29 okay: [Later…] Is everything okay?']);
    // …and Mission 30 since its pass (mission30.test.ts): one cue, before "Is everything okay?" at the meal.
    const m30 = stepsOf(mission(30), 'rehearsal')[0]!.plan.turns.filter((t) => t.cue).map((t) => `M30 ${t.id}: [${t.cue!.en}] ${t.line.en}`);
    expect(m30).toEqual(['M30 okay: [Later…] Is everything okay?']);
    // Same places in French and Spanish, each with its own words; the cue itself is app-language copy.
    const where = (l: Lang): string[] => cues(l).map((c) => c.slice(0, c.indexOf(']') + 1));
    expect(where('fr')).toEqual(where('en'));
    expect(where('es')).toEqual(where('en'));
    for (const lang of LANGS) for (const m of BOOTCAMP_PLAN) for (const d of Object.values(MISSIONS_BY_LANG[lang]![m.day]!.dialogues)) for (const n of d.nodes.filter((x) => x.cue)) {
      expect([n.who, (n.cue!.he ?? '').trim() !== '', (n.cue!.en ?? '').trim() !== ''], `${lang} ${m.id} ${n.id}`).toEqual(['npc', true, true]);
    }
  });
  it('no transition label is left inside anything that is spoken — any mission, any language, any branch, practice included', () => {
    for (const lang of LANGS) for (const m of BOOTCAMP_PLAN) for (const line of speech(MISSIONS_BY_LANG[lang]![m.day]!)) {
      expect(line, `${lang} ${m.id}`).not.toMatch(LABEL);
    }
    // …nor in the translation shown with the line.
    for (const m of BOOTCAMP_PLAN) for (const d of Object.values(MISSIONS_BY_LANG.en![m.day]!.dialogues)) for (const n of d.nodes) expect(`${n.he} ${n.tr?.he ?? ''} ${n.tr?.en ?? ''}`, `${m.id} ${n.id}`).not.toMatch(LABEL);
  });
  it('every spoken word around the jump is kept, and a pause is still a pause', () => {
    // Mission 22: one line became two beats of the same speaker — same words, the label between them is now the cue.
    for (const [lang, a, b] of [['en', "Of course — I'll bring the right one right away.", "Here's your bill."], ['fr', 'Bien sûr — je vous apporte le bon tout de suite.', 'Voici l’addition.'], ['es', 'Claro — le traigo el correcto enseguida.', 'Aquí tiene la cuenta.']] as const) {
      const d = mission(22, lang).dialogues['fixing-problems']!;
      const first = node(d, 'n5'); const second = node(d, 'n5b');
      expect([first.who, first.en, first.next, first.cue], lang).toEqual(['npc', a, 'n5b', undefined]);
      expect([second.who, second.en, second.next, second.cue?.en], lang).toEqual(['npc', b, 'c6', 'Later…']);
    }
    // The other conversations: the line is what it was, minus the label.
    expect(node(mission(14).dialogues['sit-down-meal']!, 'n5b').en).toBe('Is everything okay?');
    expect(node(mission(17).dialogues['supermarket']!, 'n3').en).toBe('Hi! Is that everything?');
    expect(node(mission(17, 'fr').dialogues['supermarket']!, 'n3').en).toBe('Bonjour ! Ce sera tout ?');
    expect(node(mission(17, 'es').dialogues['supermarket']!, 'n3').en).toBe('¡Hola! ¿Eso es todo?');
    // A line that merely opens with a pause is ordinary speech and stays spoken.
    for (const n of [7, 10, 29, 30]) expect(speech(mission(n)).filter((l) => l.startsWith('…')), `M${n}`).toContain('…We are almost there. Is here okay?');
  });
  it('scene count and the learner\'s turns did not move: only Mission 22 gained a beat, by the same speaker', () => {
    const turns = (n: number, lang: Lang): string => scenes(mission(n, lang)).map((d) => cinematicTranscript(d).map((l) => l.who[0]).join('')).join('|');
    for (const lang of LANGS) {
      expect(BOOTCAMP_PLAN.reduce((k, _m, i) => k + scenes(mission(i + 1, lang)).length, 0), lang).toBe(50);
      for (let n = 1; n <= 30; n++) expect(turns(n, lang), `${lang} M${n}`).toBe(turns(n, 'en'));
    }
    expect(turns(22, 'en')).toBe('nynynnynynyn|nynynynynyn');
    expect(turns(14, 'en')).toBe('nynnynynynnyn');
  });
  it('the practice that quotes those lines quotes them without the label too', () => {
    for (const lang of LANGS) for (const n of [14, 17]) {
      const d = mission(n, lang);
      const said = new Set(Object.values(d.dialogues).flatMap((x) => x.nodes.filter((y) => y.who === 'npc').map((y) => y.en)));
      for (const r of rush(d).rounds) if (r.npc) expect(said.has(r.npc.en), `${lang} M${n}: ${r.npc.en}`).toBe(true);
    }
  });
});

describe('legacy history: what a learner practised in the old Mission 29 still counts', () => {
  const OLD = ['phrase.rest.table-for-two', 'phrase.rest.bill-please', 'phrase.pay.by-card'];
  const at = '2026-01-01T10:00:00Z';

  it('the three old ids map to exactly the Core sentences the mission now says at those turns', () => {
    expect(LEGACY_ALIASES).toEqual({
      'phrase.rest.table-for-two': 'phrase.rest.table-two',
      'phrase.rest.bill-please': 'phrase.rest.the-bill',
      'phrase.pay.by-card': 'phrase.money.by-card',
    });
    for (const lang of LANGS) for (const [old, now] of Object.entries(LEGACY_ALIASES)) expect(canonicalSentenceId(lang, `${lang}.${old}`), `${lang} ${old}`).toBe(`${lang}.${now}`);
    // The same request, by its Core sentence: table → the table line, bill → the bill line, card → the card line.
    const said = (scene: string, k: number): string => strip(screens(mission(29).dialogues[scene]!)[k]!.choices!.find((c) => c.correct && !isTool(c.itemId))!.itemId);
    expect([said('dr-order', 0), said('dr-pay', 0), said('dr-pay', 1)]).toEqual(['phrase.rest.table-two', 'phrase.rest.the-bill', 'phrase.money.by-card']);
    expect(mission(29).items.filter((i) => ['phrase.rest.table-two', 'phrase.rest.the-bill', 'phrase.money.by-card'].includes(strip(i.id))).map((i) => i.text)).toEqual(['A table for two, please.', 'The bill, please.', 'By card, please.']);
  });
  it('every target is a canonical sentence of the Core, in every language', () => {
    for (const lang of LANGS) {
      const canonical = new Set(sentenceCatalog(lang).groups.flatMap((g) => g.items.map((i) => i.id)));
      for (const now of Object.values(LEGACY_ALIASES)) expect(canonical.has(`${lang}.${now}`), `${lang} ${now}`).toBe(true);
    }
  });
  it('practice stored under an old id counts for its Core sentence — and without the mapping it would be lost', () => {
    for (const lang of LANGS) {
      const deck = buildSentenceDeck(lang);
      const log = OLD.map((id) => ({ itemId: `${lang}.${id}`, outcome: 'pass', at }));
      expect(practicedIds(deck, log).size, lang).toBe(0);
      expect(practicedIds(deck, log, (id) => canonicalSentenceId(lang, id)), lang).toEqual(new Set(Object.values(LEGACY_ALIASES).map((id) => `${lang}.${id}`)));
      // Old and new id for the same sentence are ONE practised sentence, not two.
      const both = [...log, ...Object.values(LEGACY_ALIASES).map((id) => ({ itemId: `${lang}.${id}`, outcome: 'pass', at }))];
      expect(practicedIds(deck, both, (id) => canonicalSentenceId(lang, id)).size, lang).toBe(3);
    }
  });
  it('the old ids are not active Core sentences again: not in a mission, the library, the deck or the derived aliases', () => {
    for (const lang of LANGS) {
      const catalog = sentenceCatalog(lang);
      const live = new Set(BOOTCAMP_PLAN.flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items.map((i) => i.id)));
      const listed = new Set(catalog.groups.flatMap((g) => g.items.map((i) => i.id)));
      const deck = new Set(buildSentenceDeck(lang).map((c) => c.id));
      for (const id of OLD.map((x) => `${lang}.${x}`)) {
        expect([live.has(id), listed.has(id), deck.has(id), catalog.aliases.has(id)], id).toEqual([false, false, false, false]);
      }
      expect(RETIRED_SENTENCES[lang].some((r) => OLD.includes(strip(r.id))), lang).toBe(false); // history is solved by the alias, not by archiving
    }
    expect(canonicalSentenceId('en', 'en.phrase.not.a-sentence')).toBe('en.phrase.not.a-sentence');
  });
});

describe('all three languages get the same practice, each in its own words', () => {
  it('every step of Missions 25–30 validates in English, French and Spanish', () => {
    for (const lang of LANGS) for (let n = 25; n <= 30; n++) {
      const day = mission(n, lang);
      const ids = new Set(day.items.map((i) => i.id));
      for (const s of day.steps) {
        expect(validatePracticeStep(s, ids, (id) => day.items.find((i) => i.id === id)?.text), `${lang} M${n} ${s.kind}`).toEqual([]);
        if (s.kind === 'tool') expect(ids.has(s.itemId), `${lang} M${n}`).toBe(true);
        if (s.kind === 'replies') for (const id of [s.saidItemId, ...s.replyIds]) expect(ids.has(id), `${lang} M${n} ${id}`).toBe(true);
        if (s.kind === 'swipe') for (const id of s.itemIds) expect(ids.has(id), `${lang} M${n} ${id}`).toBe(true);
        if (s.kind === 'ambush') for (const id of [s.correctItemId, s.wrongItemId]) expect(ids.has(id), `${lang} M${n} ${id}`).toBe(true);
      }
      for (const d of Object.values(day.dialogues)) for (const nd of d.nodes) for (const c of nd.choices ?? []) expect(ids.has(c.itemId!), `${lang} M${n} ${c.itemId}`).toBe(true);
    }
  });
  it('same steps, scenes, decisions and accepted answers in every language', () => {
    const shape = (day: BootcampDayContent): unknown => [
      day.steps.map((s) => {
        if (s.kind === 'quickReply') return [s.kind, s.challenge ?? false, s.rounds.map((r) => [strip(r.promptItemId), Boolean(r.npc), r.situation, r.options.map((o) => [strip(o.itemId), o.correct, Boolean(o.text)])])];
        if (s.kind === 'swap') return [s.kind, s.rounds.map((r) => [strip(r.itemId), r.cue, r.options.map((o) => [o.correct, o.meaning.he])])];
        if (s.kind === 'matchPairs') return [s.kind, s.pairs.map((p) => [strip(p.promptItemId), strip(p.answerItemId), p.answerLabel, p.answerGloss])];
        if (s.kind === 'ambush') return [s.kind, s.mode, strip(s.correctItemId), strip(s.wrongItemId)];
        if (s.kind === 'tool') return [s.kind, strip(s.itemId)];
        if (s.kind === 'replies') return [s.kind, strip(s.saidItemId), s.replyIds.map(strip)];
        if (s.kind === 'swipe') return [s.kind, s.itemIds.map(strip)];
        if (s.kind === 'dialogue') return [s.kind, s.dialogueId];
        // A rehearsal (Mission 30): the same decisions, options and acknowledgements — each language in its own words.
        if (s.kind === 'rehearsal') return [s.kind, s.plan.handoff ?? false, s.plan.turns.map((t) => [t.id, t.scene, t.asks, t.correct, Boolean(t.aside), t.options.map((o) => [o.id, o.intent, strip(o.itemId)])])];
        return s;
      }),
      Object.values(day.dialogues).map((d) => [d.id, d.cold ?? false, d.nodes.map((n) => [n.id, n.who, n.next, n.fast ?? false, n.slow ?? false, n.end ?? false, (n.choices ?? []).map((c) => [strip(c.itemId), c.correct, c.next])])]),
    ];
    // (Mission 25's parity — its cards, boards and chip — is mission25.test.ts #53; Mission 26's — its cards, board and taps — mission26.test.ts #54; Mission 27's — mission27.test.ts #49; Mission 28's — mission28.test.ts #74; Mission 29's — mission29.test.ts #75.)
    for (let n = 30; n <= 30; n++) for (const lang of ['fr', 'es'] as const) expect(shape(mission(n, lang)), `${lang} M${n}`).toEqual(shape(mission(n)));
  });
  it('French and Spanish lines are not left in English', () => {
    for (let n = 25; n <= 30; n++) {
      const en = Object.values(mission(n).dialogues).flatMap((d) => d.nodes.filter((x) => x.who === 'npc').map((x) => x.en));
      for (const lang of ['fr', 'es'] as const) {
        const other = Object.values(mission(n, lang).dialogues).flatMap((d) => d.nodes.filter((x) => x.who === 'npc').map((x) => x.en));
        other.forEach((line, i) => expect(line, `${lang} M${n}`).not.toBe(en[i]));
      }
    }
  });
});

/* ── scaffolding decreases ───────────────────────────────────────────────────────────────────── */

describe('scaffolding decreases across the phase', () => {
  it('25–27 teach; 28–30 do not — no key sentences, word intro, expected replies, quiz, review or cold open', () => {
    for (const lang of LANGS) {
      // Missions 25, 26 and 27 teach with whole-line cards since their own passes (mission25.test.ts, mission26.test.ts, mission27.test.ts).
      for (const n of [25, 26, 27]) expect(stepsOf(mission(n, lang), 'prime').length, `${lang} M${n}`).toBeGreaterThan(0);
      // Missions 28, 29 and 30 are one performance each since their passes (mission28.test.ts … mission30.test.ts): no card, no deck, no drill.
      expect(new Set(mission(30, lang).steps.map((s) => s.kind)), `${lang} M30`).toEqual(new Set(['talk', 'rehearsal', 'video', 'summary']));
      expect(new Set(mission(28, lang).steps.map((s) => s.kind)), `${lang} M28`).toEqual(new Set(['talk', 'noSubtitles', 'video', 'summary']));
      expect(new Set(mission(29, lang).steps.map((s) => s.kind)), `${lang} M29`).toEqual(new Set(['talk', 'rehearsal', 'video', 'summary']));
    }
  });
  it('no mission of the phase has a meaning quiz, and the reviews are short (25–27) or gone (28–30)', () => {
    for (let n = 25; n <= 30; n++) expect(stepsOf(mission(n), 'quiz'), `M${n}`).toHaveLength(0);
    expect([25, 26, 27, 28, 29, 30].map((n) => reviewed(mission(n)).length)).toEqual([0, 0, 0, 0, 0, 0]); // Missions 25, 26 and 27: no review deck since their passes (no vocabulary deck)
  });
  it('translation before the answer: still there in 25–27, never in 28–30', () => {
    for (const n of [25, 26, 27]) expect(translatedBeforeAnswer(mission(n)), `M${n}`).toBeGreaterThan(0);
    for (const n of [28, 29, 30]) {
      expect(translatedBeforeAnswer(mission(n)), `M${n}`).toBe(0);
      for (const d of scenes(mission(n))) expect(d.cold, `M${n} ${d.id}`).toBe(true);
    }
  });
  it('no mission asks 40 questions', () => {
    const count = (day: BootcampDayContent): number =>
      stepsOf(day, 'replies').reduce((k, s) => k + s.replyIds.length, 0) + stepsOf(day, 'quickReply').reduce((k, s) => k + s.rounds.length, 0)
      + stepsOf(day, 'swap').reduce((k, s) => k + s.rounds.length, 0) + stepsOf(day, 'matchPairs').reduce((k, s) => k + s.pairs.length, 0)
      + stepsOf(day, 'ambush').length
      // Missions 28, 29 and 30 play their decisions in their one step (28: 12 heard turns + 4 Quick Mix rounds; 29: the
      // evening's 13; 30: the day's 19 — its three acknowledgements play by themselves); their scenes are the record.
      + (runsPerformance(day) ? [...stepsOf(day, 'noSubtitles'), ...stepsOf(day, 'rehearsal')].reduce((k, s) => k + s.plan.turns.length + s.plan.mix.length, 0) : scenes(day).flatMap(screens).length);
    const totals = [25, 26, 27, 28, 29, 30].map((n) => count(mission(n)));
    expect(totals).toEqual([24, 17, 17, 16, 13, 19]); // Mission 25: 18 interactions + 8 conversation turns since its pass (mission25.test.ts); Missions 26 and 27: 12 quick-reply rounds + 5 conversation turns each since their passes (their 3 meaning taps are not counted here — mission26.test.ts, mission27.test.ts)
    for (const t of totals) expect(t).toBeLessThan(40);
    expect(totals[2]!).toBeLessThan(totals[0]!); // Emergency is tighter than Mission 25 (as light as Mission 26 since its pass)
  });
  it('the difficulty is never an unknown word: every line of every mission is made of words already met', () => {
    for (const lang of LANGS) {
      // Teaching missions: their own sentences and conversation are the new material; the speed
      // chain and the fast final line may add nothing to it.
      for (const n of [25, 26, 27]) {
        const day = mission(n, lang);
        const finals = [...(rush(day)?.rounds ?? []).flatMap((r) => [r.npc?.en ?? '', ...r.options.map((o) => o.text ?? '')]), ...stepsOf(day, 'ambush').map((s) => s.npc.en)];
        expect(unknownIn(finals, vocabulary(lang, n, true)), `${lang} M${n}`).toEqual([]);
      }
      // 28–30: zero new language capability. Everything was met BEFORE the mission — except the one
      // known gap below, which Mission 29's pass keeps as context only (a wrapper the answer never depends on).
      for (const n of [28, 29, 30]) expect(unknownIn(lines(mission(n, lang)), vocabulary(lang, n - 1)), `${lang} M${n}`).toEqual(NOT_YET_TAUGHT[lang][n] ?? []);
    }
  });
  it('the known gap is real and owned by Mission 29: "¿Es su primera vez en la ciudad?" — "ciudad" is learned nowhere before it (Mission 07 no longer pretends to teach it; Mission 29 keeps it as a wrapper, never what decides the answer)', async () => {
    const { learnedBefore } = await import('./priorLearning.js');
    const asked = { en: 'First time in the city?', fr: 'C’est votre première fois dans la ville ?', es: '¿Es su primera vez en la ciudad?' };
    for (const lang of LANGS) {
      // Mission 29's cold taxi scene asks it (its locked dialogue is untouched)…
      expect(JSON.stringify(mission(29, lang).dialogues), lang).toContain(asked[lang]);
      // …and Mission 07 (the taxi) never says it any more: it teaches only its own ride.
      expect(JSON.stringify(mission(7, lang)), lang).not.toMatch(/First time in the city|première fois dans la ville|primera vez en la ciudad|ciudad/);
    }
    // Under the STRICT rule: English "city" and French "ville" were genuinely taught (Mission 06's
    // "city centre" / "centre-ville"); Spanish "ciudad" never was — hence the gap, exactly.
    expect(learnedBefore('en', 29).words.has('city')).toBe(true);
    expect(learnedBefore('fr', 29).words.has('ville')).toBe(true);
    expect(learnedBefore('es', 29).words.has('ciudad')).toBe(false);
  });
  it('28–30 use only sentences an earlier mission taught, under the same id and wording', () => {
    for (const lang of LANGS) for (const n of [28, 29, 30]) {
      const earlier = new Map(BOOTCAMP_PLAN.slice(0, n - 1).flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items).map((i) => [i.id, i.text]));
      for (const it of mission(n, lang).items) expect(earlier.get(it.id), `${lang} M${n} ${it.id}`).toBe(it.text);
    }
  });
});

/* ── high stakes ─────────────────────────────────────────────────────────────────────────────── */

describe('high-stakes missions (25–27): language practice, not advice', () => {
  it('no guarantee, no claim that a medicine is right or safe, no promise that help arrives', () => {
    for (const lang of LANGS) for (const n of [25, 26, 27]) {
      const text = allCopy(mission(n, lang));
      expect(text, `${lang} M${n}`).not.toMatch(/guarantee|safe for you|is safe|will work|definitely|will cure|sans danger|es seguro|מובטח|בטוח לשימוש/i);
    }
    // The cards the learner reads after practising never say help WILL come or that anything was done "right".
    for (const n of [25, 26, 27]) for (const s of stepsOf(mission(n), 'receipt')) expect(s.text.en, `M${n}`).not.toMatch(/will (come|arrive|be there)|everything right|you are safe/i);
  });
  it('no country emergency number anywhere', () => {
    for (const lang of LANGS) for (const n of [25, 26, 27]) expect(allCopy(mission(n, lang)), `${lang} M${n}`).not.toMatch(/\b(911|112|999|100|101|102|103|15|17|18|061|091)\b/);
  });
  it('Recovery is the better move than guessing: 25 keeps it inside the conversation (Mission 25, since its pass, ends on ANOTHER CASE — mission25.test.ts; Missions 26 and 27, since their passes, have no help tool: a miss is asked again slowly — and they end on ANOTHER PHARMACY / ANOTHER EMERGENCY — mission26.test.ts, mission27.test.ts)', () => {
    expect(withRecovery(mission(25))).toEqual(['police-station:phrase.recovery.what-mean']);
    expect(withRecovery(mission(26))).toEqual([]);
    expect(withRecovery(mission(27))).toEqual([]);
    for (const n of [25, 26, 27]) expect(stepsOf(mission(n), 'ambush'), `M${n}`).toHaveLength(0);
  });
});

/* ── Mission 25 ──────────────────────────────────────────────────────────────────────────────── */

describe('Mission 25 — Lost / Stolen / Police', () => {
  it('has its own pass since: one survival story with a 📁 CASE FILE — mission25.test.ts (its flow, tools, audits and final)', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(fileURLToPath(new URL('./mission25.test.ts', import.meta.url)))).toBe(true);
    expect(kinds(mission(25)).filter((k) => k === 'dialogue')).toHaveLength(2);
  });
});

/* ── Mission 26 ──────────────────────────────────────────────────────────────────────────────── */

describe('Mission 26 — Pharmacy & Health', () => {
  it('has its own pass since: one short pharmacy visit with a 💊 PHARMACY CARD — mission26.test.ts (its flow, lines, audits, senses and final)', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(fileURLToPath(new URL('./mission26.test.ts', import.meta.url)))).toBe(true);
    expect(kinds(mission(26)).filter((k) => k === 'dialogue')).toHaveLength(1);
  });
});

/* ── Mission 27 ──────────────────────────────────────────────────────────────────────────────── */

describe('Mission 27 — Emergency', () => {
  it('has its own pass since: one short SOS call with a 🚨 EMERGENCY CALL board — mission27.test.ts (its flow, lines, audits, senses and final)', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(fileURLToPath(new URL('./mission27.test.ts', import.meta.url)))).toBe(true);
    expect(kinds(mission(27)).filter((k) => k === 'dialogue')).toHaveLength(1);
  });
  it('calm tone: the cards the learner reads do not shout and do not judge', () => {
    for (const s of stepsOf(mission(27), 'receipt')) { expect(s.text.en).not.toMatch(/!|panic|hurry/i); expect(s.text.he).not.toMatch(/!/); }
  });
});

/* ── Mission 28 ──────────────────────────────────────────────────────────────────────────────── */

describe('Mission 28 — No Subtitles', () => {
  it('has its own pass since: three heard scenes, a Quick Mix and a confidence result in one No Subtitles step — mission28.test.ts (its audit, ladder, screens and final)', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(fileURLToPath(new URL('./mission28.test.ts', import.meta.url)))).toBe(true);
    expect(stepsOf(mission(28), 'noSubtitles')).toHaveLength(1);
    expect(stepsOf(mission(28), 'dialogue')).toHaveLength(0);
  });
  it('the untaught surprises stay gone', () => {
    for (const lang of LANGS) expect(lines(mission(28, lang)).join('\n'), lang).not.toMatch(/changed|a changé|ha cambiado|about to close|va fermer|a punto de cerrar|heads up|sorry to rush|presser|prisas/i);
  });
});

/* ── Mission 29 ──────────────────────────────────────────────────────────────────────────────── */

describe('Mission 29 — Dress Rehearsal', () => {
  it('has its own pass since: one continuous evening — ride, dinner, the one surprise, payment — in one rehearsal step — mission29.test.ts (its audit, decisions, reveal and result)', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(fileURLToPath(new URL('./mission29.test.ts', import.meta.url)))).toBe(true);
    expect(stepsOf(mission(29), 'rehearsal')).toHaveLength(1);
    expect(stepsOf(mission(29), 'dialogue')).toHaveLength(0);
  });
  it('no translation before the answer — but, unlike Mission 28, the line is written (the rehearsal is subtitled; its scenes stay cold)', () => {
    for (const d of scenes(mission(29))) expect(d.cold).toBe(true);
    expect(translatedBeforeAnswer(mission(29))).toBe(0);
    for (const lang of LANGS) expect(stepsOf(mission(29, lang), 'rehearsal')[0]!.plan.subtitles, lang).toBe(true);
  });
  it('it is written once for the three languages (no hand-written copy can drift)', () => {
    const src = (f: string): string => readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
    expect(src('./core/dressRehearsal.ts')).toContain('export const DRESS_REHEARSAL: MissionSpec');
    expect(src('./registry.ts')).not.toContain('DAY28');
    expect(src('./fr/index.ts')).not.toContain('DAY28');
    expect(src('./es/index.ts')).not.toContain('DAY28');
  });
});

/* ── Mission 30 ──────────────────────────────────────────────────────────────────────────────── */

describe('Mission 30 — A Complete Day Abroad Alone', () => {
  const day = mission(30);
  const planOf = (d: BootcampDayContent) => stepsOf(d, 'rehearsal')[0]!.plan;
  it('has its own pass since: one complete day — 2 · 3 · 5 · 7 · 2 decisions in one rehearsal step, then ✅ YOU\'RE READY — mission30.test.ts (its audit, acknowledgements, reveal and finale)', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(fileURLToPath(new URL('./mission30.test.ts', import.meta.url)))).toBe(true);
    expect(stepsOf(day, 'rehearsal')).toHaveLength(1);
    expect(stepsOf(day, 'dialogue')).toHaveLength(0);
  });
  it('one coherent day in five scenes — morning, getting around, a meal, a traveler, the evening — and nothing else', () => {
    expect(Object.keys(day.dialogues)).toEqual(['fin-morning', 'fin-taxi', 'fin-lunch', 'fin-chat', 'fin-evening']);
    expect(planOf(day).scenes.map((s) => s.id)).toEqual(['morning', 'taxi', 'meal', 'chat', 'night']);
    for (const d of scenes(day)) expect(d.cold, d.id).toBe(true);
    expect(translatedBeforeAnswer(day)).toBe(0);
  });
  it('nineteen real decisions; the three acknowledgements — the goodnight included — are no screen and no tap at all', () => {
    const p = planOf(day);
    expect(p.scenes.map((s) => p.turns.filter((t) => t.scene === s.id).length)).toEqual([2, 3, 5, 7, 2]);
    for (const t of p.turns) expect(t.options.filter((o) => o.id !== t.correct).length, t.id).toBeGreaterThan(0);
    expect(p.turns.filter((t) => t.aside).map((t) => t.aside!.reply)).toEqual(['Okay, thank you.', 'No problem, thank you.', 'Thank you. Good night!']);
  });
  it('one real problem at the meal — and no police, medical or emergency incident is manufactured', () => {
    expect(planOf(day).turns.filter((t) => t.asks === 'complaint').map((t) => [t.id, t.scene])).toEqual([['onions', 'meal']]);
    for (const lang of LANGS) {
      expect(mission(30, lang).items.map((i) => strip(i.id)).filter((id) => /^(phrase|reply)\.(lost|pharm|emerg)\./.test(id)), lang).toEqual([]);
    }
    expect(JSON.stringify(Object.values(day.dialogues))).not.toMatch(/police|ambulance|doctor|stolen|allerg|hurt/i);
  });
  it('capability coverage: each thing the Core taught is demonstrated by a decision of the day', () => {
    const answers = new Set(planOf(day).turns.map((t) => `${t.scene}:${strip(t.options.find((o) => o.id === t.correct)!.itemId)}`));
    const matrix: [capability: string, decision: string][] = [
      ['say what you have', 'morning:phrase.core.i-have'],
      ['ask for what you need', 'morning:phrase.core.do-you-have'],
      ['give a destination', 'taxi:phrase.taxi.to-address'],
      ['say how long you are staying', 'taxi:phrase.border.two-weeks'],
      ['stop and pay the driver', 'taxi:phrase.taxi.stop-here'],
      ['get a table', 'meal:phrase.rest.table-two'],
      ['order with a special request', 'meal:phrase.rest.chicken-no-onions'],
      ['say something is wrong', 'meal:phrase.fix.not-ordered'],
      ['say what you asked for', 'meal:phrase.rest.no-onions'],
      ['ask for the bill', 'meal:phrase.rest.the-bill'],
      ['say where you are from', 'chat:phrase.social.from-israel'],
      ['talk about the past', 'chat:phrase.past.i-went'],
      ['react to the past', 'chat:phrase.past.it-was-great'],
      ['talk about the future', 'chat:phrase.future.going-to-vietnam'],
      ['say for how long', 'chat:phrase.future.ill-be-there'],
      ['give an opinion', 'chat:phrase.opin.dont-think-so'],
      ['ask back', 'chat:phrase.future.where-next'],
      ['answer a dense question', 'night:phrase.recovery.thank-you'],
      ['say how the day was', 'night:phrase.past.it-was-good'],
    ];
    for (const [capability, decision] of matrix) expect(answers.has(decision), `${capability} → ${decision}`).toBe(true);
    expect(new Set(matrix.map(([, d]) => d)).size).toBe(19); // every decision of the day demonstrates something
    expect(matrix).toHaveLength(planOf(day).turns.length);
    // "Understand a price said fast" and "accept the fix politely" are heard and acknowledged — no longer decisions;
    // recovery is the engine's own (a miss → the same line, slowly) on every line (mission30.test.ts).
  });
  it('the past/future pair is a real decision in both directions', () => {
    const t = (id: string) => planOf(day).turns.find((x) => x.id === id)!.options.map((o) => [strip(o.itemId), o.id === planOf(day).turns.find((x) => x.id === id)!.correct]);
    expect(t('today')).toEqual([['phrase.past.i-went', true], ['phrase.future.tomorrow-morning', false]]);
    expect(t('next')).toEqual([['phrase.future.going-to-vietnam', true], ['phrase.past.i-went', false]]);
  });
  it('the finale says what was demonstrated — ✅ YOU\'RE READY — and does not claim fluency', () => {
    const last = day.steps[day.steps.length - 1]!;
    if (last.kind !== 'summary' || !last.finale) throw new Error('no finale');
    expect(last.finale.title.en).toBe("✅ YOU'RE READY");
    expect(last.finale.moments.map((m) => m.label.en)).toEqual(['Started the day', 'Got around', 'Ordered and fixed a problem', 'Had a real conversation', 'Finished the day']);
    const all = [last.finale.title, last.finale.body, ...last.finale.moments.map((m) => m.label)].flatMap((x) => [x.en, x.he]).join(' ');
    expect(all).not.toMatch(/fluent|fluency|native|perfect|שוטף|מושלם/i);
  });
});
