import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HotelStaySummary, splitTimeBoard } from './HotelStaySummary.js';
import { missionVideo } from '../videos/missionVideo.js';
import { coachFor } from '../companion/companionCoach.js';
import { answersFollow, runNpcBeat } from './dialogueBeat.js';
import { cinematicTranscript } from './exportDialogue.js';
import { coverageOf, hasChunk, plain, type CoverageLang } from './mission01Coverage.js';
import { M23_CONCEPTS, M23_CONTEXT_ONLY } from './mission23Coverage.js';
import { missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import {
  F_BEACH, F_GOOD, F_MUSEUM, F_TEN, F_TWENTY, FREE_TILES, FRIEND_TILES, M23_PROPS, M23_SLOTS, MAYBE_NOT_SURE, N_COME_ON, N_FREE_SIX, N_GOOD_PRICE, N_GREAT, N_HEAT, N_WALKING,
  PICK_A_TOUR, SAID, TOOLS, TOOL_SAID, TOUR_STAGES, Y_LIKE, Y_NOT_SURE, Y_STRANGE, anotherPlan, pickATour, tourState,
} from './practiceOpinions.js';
import { validatePracticeStep } from './practiceEngines.js';
import { WORD_SENSES, auditWords, learnedBefore, missionContent, senseWords, teachingEncounters, unpreparedChunks, unpreparedWords } from './priorLearning.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { RETIRED_SENTENCES } from './retired.js';
import type { L4 } from './author.js';
import type { SpeakResult } from '../../shared/audio/tts.js';
import type { BootcampDayContent, BootcampStep } from './types.js';

/**
 * Mission 23 — Opinions, Feelings & Reactions: A REAL SOCIAL DECISION. A friend suggests a tour; the learner gives an
 * opinion, disagrees, gives a reason, hesitates — and decides. Five production tools (OPINION → DISAGREE → REASON →
 * MAYBE → YES), the friend's lines as comprehension, 🎟️ PICK A TOUR revealing each fact only once heard, and a final of
 * ANOTHER PLAN (another arc, verified-prior details). No grammar, no builder, no Flex.
 */
const LANGS = ['en', 'es', 'fr'] as const;
const IX = { en: 0, fr: 1, es: 2 } as const;
const day = (lang: CoverageLang, n = 23): BootcampDayContent => missionContent(lang, n);
const strip = (id: string | undefined): string => (id ?? '').replace(/^[a-z]{2}\./, '');
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const stepsOf = <K extends BootcampStep['kind']>(d: BootcampDayContent, kind: K): Extract<BootcampStep, { kind: K }>[] => d.steps.filter((s): s is Extract<BootcampStep, { kind: K }> => s.kind === kind);
const text = (d: BootcampDayContent, id: string | undefined): string => d.items.find((i) => i.id === id)?.text ?? '';
const SCENE = 'choosing-a-tour';
const scene = (d: BootcampDayContent) => d.dialogues[SCENE]!;
const script = (lang: CoverageLang): string[] => cinematicTranscript(scene(day(lang))).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`);
type QR = Extract<BootcampStep, { kind: 'quickReply' }>;
type VM = Extract<BootcampStep, { kind: 'visualMatch' }>;
type Round = QR['rounds'][number];
const accepted = (r: Round): string => strip(r.options.find((o) => o.correct)!.itemId);
const said = (d: BootcampDayContent, o: Round['options'][number]): string => o.text ?? text(d, o.itemId);
const heardIn = (d: BootcampDayContent, r: Round): string => r.npc?.en ?? text(d, r.promptItemId);
const cardsOf = (d: BootcampDayContent) => stepsOf(d, 'prime').flatMap((p) => p.words);
const primeAt = (d: BootcampDayContent, key: string): number => d.steps.findIndex((s) => s.kind === 'prime' && s.words.some((w) => w.key === key));
const videoAt = (d: BootcampDayContent): number => d.steps.findIndex((s) => s.kind === 'video' && s.mode === 'again');
const dialogueAt = (d: BootcampDayContent): number => d.steps.findIndex((s) => s.kind === 'dialogue');
const at = (x: L4, lang: CoverageLang): string => x[IX[lang]];
const tilesAre = (tiles: { id: string }[]) => (s: BootcampStep): s is VM => s.kind === 'visualMatch' && s.tiles.length === tiles.length && s.tiles.every((t, i) => t.id === tiles[i]!.id);
const isFriendCheck = tilesAre(FRIEND_TILES);
const isFreeCheck = tilesAre(FREE_TILES);
const interactions = (d: BootcampDayContent): number => d.steps.reduce((k, s) => k + (s.kind === 'quickReply' || s.kind === 'miniMap' || s.kind === 'visualMatch' || s.kind === 'sentenceBuilder' || s.kind === 'swap' ? s.rounds.length
  : s.kind === 'replies' ? s.replyIds.length : s.kind === 'matchPairs' ? s.pairs.length : s.kind === 'quiz' ? 1 : 0), 0);
const quickRounds = (d: BootcampDayContent, from = 0, to = d.steps.length) => d.steps.slice(from, to).flatMap((s, i) => (s.kind === 'quickReply' ? s.rounds.map((r) => [from + i, r] as const) : []));
const phaseOf = (d: BootcampDayContent, i: number): 'teaching' | 'no help' | 'final' => (i < dialogueAt(d) ? 'teaching' : i < videoAt(d) ? 'no help' : 'final');
const noHelp = (d: BootcampDayContent): QR => d.steps.slice(dialogueAt(d) + 1, videoAt(d)).find((s) => s.kind === 'quickReply') as QR;
const finalRun = (d: BootcampDayContent): QR => d.steps[videoAt(d) + 1] as QR;

/** The conversation exactly as the brief froze it (pasted verbatim) — compared EXACTLY. */
const LOCKED: Record<CoverageLang, string[]> = {
  en: ['NPC: Look — a boat tour, fifty euros. What do you think?', "YOU: I think it's too expensive.", "NPC: Really? I think it's a good price.", "YOU: I don't think so.", 'NPC: Why?', "YOU: Because it's only one hour.",
    "NPC: That's true. Look at this one — a walking tour. Do you like it?", 'YOU: Yes, I like it.', "NPC: It's free. But it starts at six in the morning.", "YOU: At six? That's strange.",
    "NPC: It's because of the heat. Are you coming?", "YOU: Maybe. I'm not sure — I'm tired.", "NPC: Come on — it's only two hours, and it's free.", "YOU: Okay, let's do it.", 'NPC: Great! See you at six!'],
  es: ['NPC: Mira — un paseo en barco, cincuenta euros. ¿Qué te parece?', 'YOU: Creo que es demasiado caro.', 'NPC: ¿De verdad? Yo creo que es un buen precio.', 'YOU: No lo creo.', 'NPC: ¿Por qué?', 'YOU: Porque es solo una hora.',
    'NPC: Es verdad. Mira este — un paseo a pie. ¿Te gusta?', 'YOU: Sí, me gusta.', 'NPC: Es gratis. Pero empieza a las seis de la mañana.', 'YOU: ¿A las seis? Qué raro.',
    'NPC: Es por el calor. ¿Vienes?', 'YOU: Quizás. No estoy seguro — estoy cansado.', 'NPC: Venga — son solo dos horas, y es gratis.', 'YOU: Vale, vamos.', 'NPC: ¡Genial! ¡Nos vemos a las seis!'],
  fr: ['NPC: Regarde — un tour en bateau, cinquante euros. Tu en penses quoi ?', 'YOU: Je pense que c’est trop cher.', 'NPC: Vraiment ? Moi, je pense que c’est un bon prix.', 'YOU: Je ne crois pas.', 'NPC: Pourquoi ?', 'YOU: Parce que c’est seulement une heure.',
    'NPC: C’est vrai. Regarde celui-ci — une visite à pied. Ça te plaît ?', 'YOU: Oui, ça me plaît.', 'NPC: C’est gratuit. Mais ça commence à six heures du matin.', 'YOU: À six heures ? C’est bizarre.',
    'NPC: C’est à cause de la chaleur. Tu viens ?', 'YOU: Peut-être. Je ne suis pas sûr — je suis fatigué.', 'NPC: Allez — c’est seulement deux heures, et c’est gratuit.', 'YOU: D’accord, on y va.', 'NPC: Super ! À six heures !'],
};
/** The brief's Hebrew support meaning, line by line. */
const HEBREW = ['תראה — סיור בסירה, חמישים יורו. מה אתה חושב?', 'אני חושב שזה יקר מדי.', 'באמת? אני חושב שזה מחיר טוב.', 'לא נראה לי.', 'למה?', 'כי זה רק שעה אחת.', 'נכון. תראה את זה — סיור רגלי. מוצא חן בעיניך?',
  'כן, זה מוצא חן בעיניי.', 'זה בחינם. אבל זה מתחיל בשש בבוקר.', 'בשש? זה מוזר.', 'זה בגלל החום. אתה בא?', 'אולי. אני לא בטוח — אני עייף.', 'נו — זה רק שעתיים, וזה בחינם.', 'בסדר, הולכים על זה.', 'מעולה! נתראה בשש!'];
/** Canonical transcript ([who, text], exact) — the same value before this pass and after (computed on both). */
const TRANSCRIPT_PRINT = { en: '0e31a676', es: '8a600772', fr: '0dd37078' };
/** The dialogue TREE — changed on purpose: one wrong line per turn, asked again slowly; no recovery branch, no alternative answer. */
const DIALOGUE_PRINT = { en: '477ad10b', es: 'e01874fc', fr: 'd5d3590e' };
const [EXPENSIVE, DONT_THINK, BECAUSE, NOT_SURE, LETS] = TOOLS;
const LIKE = 'phrase.opin.i-like-it';
const STRANGE = 'phrase.opin.thats-strange';
const LEARNER = [EXPENSIVE, DONT_THINK, BECAUSE, LIKE, STRANGE, NOT_SURE, LETS];
const CARD: Record<string, string> = { [EXPENSIVE]: 'opin.line.expensive', [DONT_THINK]: 'opin.line.dont-think', [BECAUSE]: 'opin.line.because', [NOT_SURE]: 'opin.line.not-sure', [LETS]: 'opin.line.lets' };
/** Grammar the mission must never show (EN / HE). */
const GRAMMAR = /grammar|tense|present simple|negative|negation|\bclause|adjective|adverb|conjugat|\bverbs?\b|too \+|I think \+|because \+|דקדוק|זמן הווה|שלילה|פסוקית|שם תואר|פועל|פעלים|נטייה|הטיה/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות/i;

/* ── what each step shows ─────────────────────────────────────────────────────────────────────── */

const boardText = (s: BootcampStep): string[] => {
  const t = s.kind === 'prime' ? s.intro : s.kind === 'receipt' ? s.text : 'label' in s ? s.label : undefined;
  return t ? [t.he ?? '', t.en ?? ''] : [];
};
/** Every 🎟️ PICK A TOUR board the learner sees, in order: [step, boat rows, walking-tour rows] (EN). */
const boards = (d: BootcampDayContent): [number, string[], string[], string[]][] => d.steps.flatMap((s, i) => {
  const t = boardText(s)[1] ?? '';
  if (!t.startsWith('🎟️ PICK A TOUR ¦ ')) return [];
  const plan = splitTimeBoard(t)!.plan!;
  return [[i, plan[0]!.rows.map((r) => r.text), plan[1]!.rows.map((r) => r.text), plan.map((c) => c.day)]];
});
/** The first step whose board NAMES a tour (its column head). */
const firstNamed = (d: BootcampDayContent, head: string): number => boards(d).find(([, , , h]) => h.includes(head))?.[0] ?? -1;
/** A tour's identity, in any language of the screen (target, Hebrew, English UI) — words and icons alike. */
const BOAT_ID = /boat|bateau|barco|סירה|🚤/i;
const WALK_ID = /walking|à pied|a pie\b|visite|paseo a|רגלי|🚶/i;
/** The first step whose board shows `row` (in either column). */
const firstShown = (d: BootcampDayContent, row: string): number => boards(d).find(([, b, w]) => b.includes(row) || w.includes(row))?.[0] ?? -1;
function speakable(d: BootcampDayContent): string[] {
  const out = scene(d).nodes.flatMap((n) => [n.en, ...(n.choices ?? []).map((c) => c.en)]);
  for (const s of d.steps) {
    if (s.kind === 'quickReply') for (const r of s.rounds) out.push(heardIn(d, r), ...r.options.map((o) => said(d, o)));
    if (s.kind === 'visualMatch') for (const r of s.rounds) out.push(r.audio.en);
    if (s.kind === 'prime') out.push(...s.words.map((w) => w.text));
  }
  return out.filter(Boolean);
}
function appCopy(d: BootcampDayContent): string {
  const out: string[] = [];
  for (const s of d.steps) {
    out.push(...boardText(s));
    if (s.kind === 'talk') for (const b of [s.title, ...s.body, s.cta]) out.push(b?.he ?? '', b?.en ?? '');
    if (s.kind === 'prime') for (const w of s.words) out.push(w.meaning.he ?? '', w.meaning.en ?? '');
    if (s.kind === 'visualMatch') for (const t of s.tiles) out.push(t.label ?? '', t.caption?.he ?? '', t.caption?.en ?? '');
  }
  return out.join(' | ');
}

describe('the conversation is locked, and Mission 23 is in its place (1–5)', () => {
  const N = { en: 1, es: 2, fr: 3 } as const;
  for (const lang of LANGS) it(`${N[lang]}. ${lang}: the brief's canonical dialogue, word for word — EXACT (no normalisation)`, () => {
    expect(script(lang)).toEqual(LOCKED[lang]);
  });
  it('the canonical transcript is byte-identical to the pre-pass one (target text unchanged) — and the Hebrew support is the brief\'s', () => {
    expect(Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(cinematicTranscript(scene(day(l))).map((x) => [x.who, x.en])))]))).toEqual(TRANSCRIPT_PRINT);
    for (const lang of LANGS) expect(cinematicTranscript(scene(day(lang))).map((l) => l.he), lang).toEqual(HEBREW);
  });
  it('4. all seven canonical learner turns remain exact — and they are the only lines the learner says in the conversation', () => {
    for (const lang of LANGS) {
      const turns = cinematicTranscript(scene(day(lang))).filter((l) => l.who === 'you').map((l) => l.en);
      expect(turns, lang).toEqual(LEARNER.map((id) => at(SAID[id]!, lang)));
      expect(turns, lang).toEqual(LOCKED[lang].filter((l) => l.startsWith('YOU: ')).map((l) => l.slice(5)));
    }
  });
  it('the dialogue tree is pinned: every turn a real decision — one wrong line of this conversation, asked again slowly, then the same choice', () => {
    for (const lang of LANGS) {
      const nodes = scene(day(lang)).nodes;
      for (const n of nodes.filter((x) => x.who === 'you')) {
        expect(n.choices!.filter((c) => c.correct), `${lang} ${n.id}`).toHaveLength(1);
        const wrong = n.choices!.filter((c) => !c.correct);
        expect(wrong, `${lang} ${n.id}`).toHaveLength(1);
        expect(LEARNER, `${lang} ${n.id}`).toContain(strip(wrong[0]!.itemId));
        const again = nodes.find((x) => x.id === wrong[0]!.next)!;
        expect([again.who, again.slow, again.next], `${lang} ${n.id}`).toEqual(['npc', true, n.id]);
      }
      expect(JSON.stringify(nodes), lang).not.toMatch(/recovery\./);
    }
    expect(Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(day(l).dialogues))]))).toEqual(DIALOGUE_PRINT);
  });
  it('5. Mission 23 is "Opinions, Feelings & Reactions", twenty-third on the journey (registry key 36) — a normal mission', () => {
    expect(BOOTCAMP_PLAN[22]!.id).toBe('opinions-reactions');
    expect(BOOTCAMP_PLAN[22]!.day).toBe(36);
    expect(missionNumber(36)).toBe(23);
    expect(BOOTCAMP_PLAN[22]!.checkpoint).toBeUndefined();
    for (const lang of LANGS) expect(day(lang).title.en).toBe('Opinions, Feelings & Reactions');
  });
  /** Missions 26–30 (Missions 24–25 have their own passes since: mission24.test.ts, mission25.test.ts) — the same value on the pre-pass tree. */
  const M30 = { en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }; // Missions 26–29 have their own passes since (mission26.test.ts … mission29.test.ts) // Mission 30 re-pinned after its own pass (mission30.test.ts).
  const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
  // Re-pinned after the Mission 21 / 22 artwork commits (8277d92, bf14e7b) that followed this pass; the Mission 24 pass leaves it as it is.
  it('51. Missions 01–22 are byte-for-byte unchanged by this pass (the same value computed on the pre-pass tree)', () => { expect(raw(0, 22)).toEqual({ en: 'a49c24ae', es: '673fb48d', fr: '6ceb469a' }); });
  it('52. Mission 30 (Missions 26–29 have their own passes since: mission26.test.ts … mission29.test.ts) are byte-for-byte unchanged (Missions 24–25 have their own passes since: mission24.test.ts, mission25.test.ts) — the learner sentences the checkpoints reuse keep their id and wording (all four languages)', () => {
    expect(raw(29)).toEqual(M30);
    let reused = 0;
    for (const lang of LANGS) for (let n = 24; n <= 30; n++) for (const id of [...LEARNER, 'phrase.opin.of-course', 'phrase.opin.dont-like-it']) {
      const later = day(lang, n).items.find((i) => strip(i.id) === id);
      if (!later) continue;
      reused++;
      expect(later, `${lang} M${n} ${id}`).toEqual(day(lang).items.find((i) => strip(i.id) === id));
    }
    expect(reused).toBeGreaterThan(0);
  });
  it('43. EN / ES / FR parity: the same journey, step for step, each in its own words', () => {
    const shape = (d: BootcampDayContent): unknown => d.steps.map((s) => {
      if (s.kind === 'quickReply') return [s.kind, s.challenge ?? false, s.label, s.rounds.map((r) => [strip(r.promptItemId), Boolean(r.npc), r.options.map((o) => [strip(o.itemId), o.correct, Boolean(o.text)])])];
      if (s.kind === 'visualMatch') return [s.kind, s.challenge ?? false, s.label, s.tiles, s.rounds.map((r) => [r.correct, r.show])];
      if (s.kind === 'prime') return [s.kind, s.label, s.intro, s.words.map((w) => [w.key, w.emoji, w.image, w.line, w.meaning])];
      if (s.kind === 'receipt' || s.kind === 'talk') return [s.kind, JSON.stringify(s)];
      return s.kind;
    });
    for (const lang of ['es', 'fr'] as const) expect(shape(day(lang)), lang).toEqual(shape(day('en')));
    for (const lang of LANGS) {
      const d = day(lang);
      const ids = new Set(d.items.map((i) => i.id));
      for (const s of d.steps) expect(validatePracticeStep(s, ids, (id) => d.items.find((i) => i.id === id)?.text), `${lang} ${s.kind}`).toEqual([]);
      expect(interactions(d), lang).toBe(interactions(day('en')));
    }
  });
});

describe('PRIOR LEARNING — verified per language, not assumed (learnedBefore(lang, 23))', () => {
  const prior = (lang: CoverageLang) => learnedBefore(lang, 23);
  const known = (lang: CoverageLang, c: string): boolean => (c.includes('#') ? prior(lang).words.has(c) : plain(c).trim().includes(' ') ? prior(lang).knowsChunk(c) : prior(lang).words.has(plain(c).trim()));
  /** The brief's audit list — a chunk per language, and what it really is before Mission 23. */
  const AUDIT: Record<CoverageLang, Record<string, string>> = {
    en: { think: 'think', 'I think': 'I think', 'too expensive': 'too expensive', 'good price': 'good price', "I don't think so": "I don't think so", why: 'why', because: 'because', only: 'only', 'one hour': 'one hour', tour: 'tour', boat: 'boat', walking: 'walking', like: 'I like it', free: 'free#no-cost', six: 'six', morning: 'morning', starts: 'starts', strange: 'strange', heat: 'heat', coming: 'are you coming', maybe: 'maybe', sure: "I'm not sure", tired: 'tired', 'two hours': 'two hours', "let's do it": "let's do it", 'see you': 'see you' },
    es: { think: 'creo', 'I think': 'creo que', 'too expensive': 'demasiado caro', 'good price': 'buen precio', "I don't think so": 'no lo creo', why: 'por qué', because: 'porque', only: 'solo', 'one hour': 'una hora', tour: 'paseo', boat: 'barco', walking: 'a pie', like: 'me gusta', free: 'gratis', six: 'seis', morning: 'de la mañana', starts: 'empieza', strange: 'raro', heat: 'calor', coming: 'vienes', maybe: 'quizás', sure: 'no estoy seguro', tired: 'cansado', 'two hours': 'dos horas', "let's do it": 'vale vamos', 'see you': 'nos vemos' },
    fr: { think: 'pense', 'I think': 'je pense', 'too expensive': 'trop cher', 'good price': 'bon prix', "I don't think so": 'je ne crois pas', why: 'pourquoi', because: 'parce que', only: 'seulement', 'one hour': 'une heure', tour: 'tour', boat: 'bateau', walking: 'à pied', like: 'ça me plaît', free: 'gratuit', six: 'six', morning: 'du matin', starts: 'commence', strange: 'bizarre', heat: 'chaleur', coming: 'tu viens', maybe: 'peut-être', sure: 'je ne suis pas sûr', tired: 'fatigué', 'two hours': 'deux heures', "let's do it": 'on y va', 'see you': 'à six heures' },
  };
  const VERIFIED: Record<CoverageLang, string[]> = {
    en: ['I think', 'like', 'maybe', 'morning', 'see you', 'six', 'think', 'tired', 'too expensive'], // "I think there's a mistake" (Mission 22) · "Yes, I like it a lot" (Mission 11) · "Yes, I'm just tired" (Mission 13)
    es: ['I think', 'like', 'maybe', 'only', 'see you', 'six', 'think', 'tired', 'walking'], // "Creo que hay un error" (Mission 22) · "Sí, me gusta mucho" (Mission 11) · "Sí, solo estoy cansado" (Mission 13)
    fr: ["let's do it", 'maybe', 'only', 'six', 'tired', 'too expensive', 'walking'], // "on y va" (Missions 07, 16) · FR Mission 22 said "Je crois que…" — not "je pense"
  };
  for (const lang of LANGS) it(`${lang}: every audited item classified — VERIFIED GUARANTEED PRIOR, or NEW (taught here, on a card) — "like" in FR: the conversation`, () => {
    const verified = Object.entries(AUDIT[lang]).filter(([, c]) => known(lang, c)).map(([k]) => k).sort();
    expect(verified).toEqual([...VERIFIED[lang]].sort());
    for (const k of Object.keys(AUDIT[lang]).filter((x) => !verified.includes(x) && x !== 'like')) {
      const c = AUDIT[lang][k]!.split('#')[0]!;
      expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, c === 'vale vamos' ? 'vale, vamos' : c)), `${lang} ${k}`).toBe(true);
    }
  });
  it('continuity from Mission 22: "I think…" is prior in EN / ES (the same opening, a new purpose) — but "I think it\'s too expensive." is taught WHOLE before it is retrieved', () => {
    expect(prior('en').knowsChunk('I think')).toBe(true);
    expect(prior('es').knowsChunk('Creo que')).toBe(true);
    for (const lang of LANGS) {
      expect(prior(lang).knowsChunk(at(SAID[EXPENSIVE]!, lang)), lang).toBe(false);
      expect(teachingEncounters(missionContent(lang, 22)).some((e) => hasChunk(e.text, ({ en: "I think there's a mistake", es: 'Creo que hay un error', fr: 'Je crois qu’il y a une erreur' } as const)[lang])), lang).toBe(true);
    }
  });
  it('26. SAME FORM ≠ SAME MEANING — "free": AVAILABLE (Missions 12, 16, 18: "Are you free today?") ≠ NO COST (this mission: "It\'s free.") — registered, and only the available sense is prior', () => {
    expect(WORD_SENSES.en!.free!.map((s) => s.sense)).toEqual(['available', 'no-cost']);
    expect(prior('en').words.has('free#available')).toBe(true);
    expect(prior('en').words.has('free#no-cost')).toBe(false);
    expect(prior('en').words.has('free')).toBe(false); // never bare: a bare form satisfies nothing
    expect(senseWords('Hi! Are you free today?', 'en')).toContain('free#available');
    expect(senseWords(at(N_FREE_SIX, 'en'), 'en')).toContain('free#no-cost');
    expect(senseWords(at(N_COME_ON, 'en'), 'en')).toContain('free#no-cost');
    // ES / FR: the two senses are two different words — "libre" (prior) is not "gratis" / "gratuit" (not prior)
    expect(prior('es').words.has('libre')).toBe(true);
    expect(prior('es').words.has('gratis')).toBe(false);
    expect(prior('fr').words.has('libre')).toBe(true);
    expect(prior('fr').words.has('gratuit')).toBe(false);
  });
  it('27. the no-cost meaning is taught before it is tested: its card, then "what does it mean here?" (no cost ≠ available) — remove the card and the audit fails', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(primeAt(d, 'opin.line.free-six'), lang).toBeLessThan(d.steps.findIndex(isFreeCheck));
      expect(cardsOf(d).find((w) => w.key === 'opin.line.free-six')!.meaning.en, lang).toMatch(/costs nothing/);
      const check = d.steps.find(isFreeCheck)!;
      expect(check.rounds.map((r) => [r.audio.en, r.correct]), lang).toEqual([[at(N_FREE_SIX, lang), 'no-cost']]);
      expect(check.tiles.map((t) => t.id), lang).toEqual(['no-cost', 'available']);
      const without: BootcampDayContent = { ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== 'opin.line.free-six') } : s)) };
      expect(unpreparedWords(without, prior(lang).words, lang).join(' '), lang).toMatch(lang === 'en' ? /“free” \(no-cost\)/ : lang === 'es' ? /“gratis”/ : /“gratuit”/);
    }
  });
  it('SAME FORM ≠ SAME MEANING — "sure" / "sûr" (Sure! · Bien sûr = okay) and "coming" (Coming right up!) are prior in another sense only: guaranteed at chunk level — "I\'m not sure", "Are you coming?" are NOT prior, and their cards teach them first', () => {
    expect(prior('en').words.has('sure')).toBe(true);
    expect(prior('en').knowsChunk("I'm not sure")).toBe(false);
    expect(prior('fr').knowsChunk('je ne suis pas sûr')).toBe(false);
    expect(prior('en').knowsChunk('Are you coming?')).toBe(false);
    expect(WORD_SENSES.en?.sure).toBeUndefined(); // "Sure!" stands alone — no context cue can tell it apart: the guarantee is chunk-level
    for (const lang of LANGS) {
      const d = day(lang);
      const ids = M23_CONCEPTS.filter((c) => ['not-sure', 'are-you-coming'].includes(c.id));
      expect(unpreparedChunks(d, lang, ids), lang).toEqual([]);
      for (const key of ['opin.line.not-sure', 'opin.line.heat']) {
        const without: BootcampDayContent = { ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== key) } : s)) };
        expect(unpreparedChunks(without, lang, ids).length, `${lang} ${key}`).toBeGreaterThan(0);
      }
    }
  });
  it('FR "plaît": please (s\'il vous plaît, Missions 02–19) and like ("Ça vous plaît ici ?", Mission 11) are BOTH genuinely taught before Mission 23 — no false prior, so no sense entry is needed', () => {
    const fr = (n: number) => teachingEncounters(missionContent('fr', n)).map((e) => e.text);
    expect(fr(11)).toContain('Bienvenue ! Ça vous plaît ici ?');
    expect(fr(2).some((t) => /s’il vous plaît/.test(t))).toBe(true);
    expect(WORD_SENSES.fr?.['plaît']).toBeUndefined();
  });
  it('24. "Yes, I like it." uses verified prior: EN / ES as a chunk (Mission 11 "Yes, I like it a lot."), FR word by word with the like sense — never re-taught', () => {
    expect(prior('en').knowsChunk(at(Y_LIKE, 'en'))).toBe(true);
    expect(prior('es').knowsChunk(at(Y_LIKE, 'es'))).toBe(true);
    expect(prior('fr').knowsChunk(at(Y_LIKE, 'fr'))).toBe(false);
    for (const w of auditWords(at(Y_LIKE, 'fr'))) expect(prior('fr').words.has(w), w).toBe(true);
    for (const lang of LANGS) expect(teachingEncounters(missionContent(lang, 11)).some((e) => /like it a lot|me gusta mucho|Ça vous plaît/.test(e.text)), lang).toBe(true);
  });
  it('25. no redundant like lesson: no card, no drill, no No Help or final round — "Yes, I like it." is a confidence moment in the conversation only', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).filter((w) => w.text === at(Y_LIKE, lang)), lang).toHaveLength(0);
      expect(quickRounds(d).filter(([, r]) => accepted(r) === LIKE), lang).toHaveLength(0);
      expect(scene(d).nodes.some((n) => n.choices?.some((c) => c.correct && strip(c.itemId) === LIKE)), lang).toBe(true);
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(strip(o.itemId), lang).not.toBe(LIKE);
      expect(appCopy(d), lang).not.toMatch(/\blike\b.*\blesson\b|I like ___|like \/ dislike/i);
    }
  });
  it('31. tired — VERIFIED, not assumed: Mission 13 taught "Yes, I\'m just tired." (all three); Mission 20\'s "I was tired" is not the source — the chunk is guaranteed in ES only, so the canonical line carries it on its card, and no retrieval outside the conversation requires it', () => {
    const tiredLine = { en: "Yes, I'm just tired.", es: 'Sí, solo estoy cansado.', fr: 'Oui, je suis juste fatigué.' } as const;
    for (const lang of LANGS) expect(teachingEncounters(missionContent(lang, 13)).map((e) => e.text), lang).toContain(tiredLine[lang]);
    expect(prior('en').knowsChunk("I'm tired")).toBe(false);
    expect(prior('fr').knowsChunk('je suis fatigué')).toBe(false);
    expect(prior('es').knowsChunk('estoy cansado')).toBe(true);
    for (const lang of LANGS) {
      for (const w of auditWords({ en: "I'm tired", es: 'estoy cansado', fr: 'je suis fatigué' }[lang])) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
      const d = day(lang);
      expect(cardsOf(d).find((w) => w.key === 'opin.line.not-sure')!.text, lang).toBe(at(Y_NOT_SURE, lang));
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(said(d, o), lang).not.toMatch(/tired|cansado|fatigué/);
    }
  });
  it('40. optional content never creates false prior: a skippable miss of the conversation, the final, and the sentence list ("Of course!", "I don\'t like it." — kept for the checkpoints, never taught here)', () => {
    for (const lang of LANGS) {
      const noMiss = (l: CoverageLang, n: number): BootcampDayContent => {
        const d = missionContent(l, n);
        if (n !== 23) return d;
        return { ...d, dialogues: Object.fromEntries(Object.entries(d.dialogues).map(([id, t]) => [id, { ...t, nodes: t.nodes.filter((x) => !x.slow).map((x) => ({ ...x, choices: x.choices?.filter((c) => c.correct) })) }])) };
      };
      const a = learnedBefore(lang, 24);
      const b = learnedBefore(lang, 24, noMiss);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
      // The final is a test, never teaching: none of its lines is a chunk anyone has learned.
      for (const line of [at(F_MUSEUM, lang), at(F_TEN, lang), at(F_GOOD, lang), at(F_BEACH, lang), F_TWENTY[IX[lang]]]) expect(a.knowsChunk(line), `${lang} ${line}`).toBe(false);
      const d = day(lang);
      for (const id of ['phrase.opin.of-course', 'phrase.opin.dont-like-it']) {
        const t = text(d, `${lang}.${id}`);
        expect(t, `${lang} ${id}`).toBeTruthy();
        expect(teachingEncounters(d).some((e) => e.text === t), `${lang} ${id}`).toBe(false);
        expect(JSON.stringify(d.steps), `${lang} ${id}`).not.toContain(id);
      }
    }
  });
  const unprepared = (d: BootcampDayContent, lang: CoverageLang): string[] => unpreparedChunks(d, lang, M23_CONCEPTS.filter((c) => !prior(lang).knowsChunk(c.chunk[lang])));
  for (const lang of LANGS) {
    it(`41. STRICT TEACH-BEFORE-TEST — ${lang}: every tested word taught here or verifiably prior (with its meaning); every new chunk taught before it is tested (wrong options included)`, () => {
      expect(unpreparedWords(day(lang), prior(lang).words, lang)).toEqual([]);
      expect(unprepared(day(lang), lang)).toEqual([]);
    });
  }
  it('removing a card fails the audit — every tested line depends on the card that teaches it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const without = (key: string): BootcampDayContent => ({ ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== key) } : s)) });
      for (const [key, id] of [['opin.line.boat', 'boat-tour'], ['opin.line.good-price', 'good-price'], ['opin.line.dont-think', 'dont-think-so'], ['opin.line.because', 'because'], ['opin.line.free-six', 'its-free'],
        ['opin.line.heat', 'heat'], ['opin.line.not-sure', 'not-sure'], ['opin.line.come-on', 'two-hours-free'], ['opin.line.lets', 'lets-do-it']] as const) {
        expect(`${unprepared(without(key), lang).join(' ')} ${unpreparedWords(without(key), prior(lang).words, lang).join(' ')}`, `${lang} ${key}`).toMatch(new RegExp(`${id}|“`));
      }
    }
  });
});

describe('production — five tools, taught whole, then retrieved (6, 21–23, 28, 30, 32)', () => {
  it('6. exactly five core production tools: I think it\'s too expensive. · I don\'t think so. · Because it\'s only one hour. · Maybe. I\'m not sure. · Okay, let\'s do it.', () => {
    expect([...TOOLS]).toEqual(['phrase.opin.i-think-expensive', 'phrase.opin.dont-think-so', 'phrase.opin.because', 'phrase.opin.not-sure', 'phrase.opin.lets-do-it']);
    expect(M23_CONCEPTS.filter((c) => c.role === 'say').map((c) => c.id)).toEqual(['too-expensive', 'dont-think-so', 'because', 'maybe', 'not-sure', 'lets-do-it']);
    for (const lang of LANGS) {
      expect(noHelp(day(lang)).rounds.map(accepted), lang).toEqual([...TOOLS]);
      // the hesitation is retrieved as its reusable core — "Maybe. I'm not sure." — never with its reason
      expect(TOOL_SAID[NOT_SURE]![IX[lang]], lang).toBe(at(MAYBE_NOT_SURE, lang));
      for (const [, r] of quickRounds(day(lang))) for (const o of r.options.filter((x) => strip(x.itemId) === NOT_SURE)) expect(o.text, lang).toBe(at(MAYBE_NOT_SURE, lang));
    }
  });
  it('21–22 · 30 · 32. each tool is taught WHOLE on a card (with its meaning) before it is first retrieved — and retrieved in teaching, No Help and the final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const rounds = quickRounds(d);
      for (const id of TOOLS) {
        const first = rounds.find(([, r]) => accepted(r) === id)![0];
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeGreaterThan(0);
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeLessThan(first);
        expect(cardsOf(d).find((w) => w.key === CARD[id])!.text, `${lang} ${id}`).toBe(SAID[id]![IX[lang]]);
        expect(new Set(rounds.filter(([, r]) => accepted(r) === id).map(([i]) => phaseOf(d, i))), `${lang} ${id}`).toEqual(new Set(['teaching', 'no help', 'final']));
      }
      const lines = script(lang).map((l) => l.slice(5));
      for (const w of cardsOf(d)) { expect(w.line, `${lang} ${w.key}`).toBe(true); expect(lines, `${lang} ${w.key}`).toContain(w.text); }
    }
  });
  it('20. "What do you think?" — understood as A REQUEST FOR AN OPINION: its card says so, and the offer is answered with the opinion (not a reason, not a disagreement)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).find((w) => w.key === 'opin.line.boat')!.meaning.en, lang).toMatch(/they want your opinion/);
      const [i, r] = quickRounds(d).find(([, x]) => strip(x.promptItemId) === 'reply.opin.boat-offer')!;
      expect(phaseOf(d, i), lang).toBe('teaching');
      expect(r.options.map((o) => [strip(o.itemId), o.correct]), lang).toEqual([[EXPENSIVE, true], [BECAUSE, false], [DONT_THINK, false]]);
    }
  });
  it('the friend disagrees — ONE lightweight semantic tap: what does your friend think? (👍 a good price · 👎 too expensive); "I think it\'s a good price" is never the learner\'s line', () => {
    expect(FRIEND_TILES.map((t) => [t.id, t.emoji])).toEqual([['good-price', '👍'], ['too-expensive', '👎']]);
    for (const lang of LANGS) {
      const d = day(lang);
      const checks = d.steps.filter(isFriendCheck);
      expect(checks.flatMap((s) => s.rounds.map((r) => [r.audio.en, r.correct])), lang).toEqual([[at(N_GOOD_PRICE, lang), 'good-price']]);
      expect(checks[0]!.quiet, lang).toBe(true);
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(said(d, o), lang).not.toBe(at(N_GOOD_PRICE, lang));
      expect(d.items.some((i) => strip(i.id).startsWith('phrase.') && i.text === at(N_GOOD_PRICE, lang)), lang).toBe(false);
    }
  });
  it('23. WHY? → BECAUSE…: "Because…" is only ever the answer to "Why?" — a whole reason, never a word on its own, never a builder', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const because = quickRounds(d).filter(([, r]) => accepted(r) === BECAUSE);
      expect(because.length, lang).toBe(3); // teaching · no help · the final (with the museum's own reason)
      for (const [, r] of because) expect(strip(r.promptItemId), lang).toBe('reply.opin.why');
      for (const [, r] of quickRounds(d)) for (const o of r.options.filter((x) => strip(x.itemId) === BECAUSE)) expect([at(SAID[BECAUSE]!, lang), F_TWENTY[IX[lang]]], lang).toContain(said(d, o));
    }
  });
  it('28. "That\'s strange." is SECONDARY: one card and the conversation (its one supported retrieval) — no drill, no No Help, no final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).filter((w) => w.text === at(Y_STRANGE, lang)), lang).toHaveLength(1);
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(strip(o.itemId), lang).not.toBe(STRANGE);
      expect(scene(d).nodes.filter((n) => n.choices?.some((c) => c.correct && strip(c.itemId) === STRANGE)), lang).toHaveLength(1);
      expect(appCopy(d), lang).not.toMatch(/strange (words|vocabulary)|weird words/i);
    }
  });
  it('29. "Are you coming?" — understood as ARE YOU JOINING US: its card says so; answered with the hesitation, with "too expensive" (it is free) as the wrong idea', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).find((w) => w.key === 'opin.line.heat')!.meaning.en, lang).toMatch(/are you joining them/);
      const rounds = quickRounds(d).filter(([, r]) => strip(r.promptItemId) === 'reply.opin.heat-coming');
      expect(rounds.map(([i]) => phaseOf(d, i)), lang).toEqual(['teaching', 'no help']);
      for (const [, r] of rounds) expect(r.options.map((o) => [strip(o.itemId), o.correct]), lang).toEqual([[NOT_SURE, true], [EXPENSIVE, false], [BECAUSE, false]]);
    }
  });
  it('the persuasion changes the decision: the friend\'s reasons to go (two hours, free) are answered with the decision — and the board turns 🤔 → ✅', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const [i, r] = quickRounds(d).find(([k, x]) => strip(x.promptItemId) === 'reply.opin.come-on' && phaseOf(d, k) === 'teaching')!;
      expect(r.options.map((o) => [strip(o.itemId), o.correct]), lang).toEqual([[LETS, true], [EXPENSIVE, false], [BECAUSE, false]]);
      const [, , walk] = boards(d).find(([k]) => k === i)!;
      expect(walk, lang).toContain('⏱️ 2 hours');
      expect(walk, lang).toContain('🤔 Maybe');
      expect(boards(d).find(([k]) => k > i)![2], lang).toContain('✅ Let’s do it');
    }
  });
  it('33. the ending is comprehension / context only: "Great! See you at six!" — a card and the conversation; never a prompt, a tap, an option or a sentence to learn', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).filter((w) => w.text === at(N_GREAT, lang)), lang).toHaveLength(1);
      for (const t of [...quickRounds(d).flatMap(([, r]) => [heardIn(d, r), ...r.options.map((o) => said(d, o))]), ...d.steps.flatMap((s) => (s.kind === 'visualMatch' ? s.rounds.map((r) => r.audio.en) : []))]) expect(t, lang).not.toBe(at(N_GREAT, lang));
      expect(d.items.some((i) => i.text === at(N_GREAT, lang)), lang).toBe(false);
    }
  });
  it('39. wrong options are pragmatically fair: never the answer, and never a tool that would ALSO answer that line naturally', () => {
    // Open lines that more than one tool answers well: a disagreement ("Really? I think it's a good price") — giving in or hedging is fair too;
    // an open "are you coming?" — yes / no / maybe; a push ("Come on — …") — maybe or no is fair too. Those tools are never wrong options there.
    const FAIR: Record<string, string[]> = {
      [at(N_GOOD_PRICE, 'en')]: [EXPENSIVE, NOT_SURE, LETS], [at(F_GOOD, 'en')]: [EXPENSIVE, NOT_SURE, LETS],
      [at(N_HEAT, 'en')]: [DONT_THINK, LETS], [at(F_MUSEUM, 'en')]: [DONT_THINK, LETS, EXPENSIVE],
      [at(N_COME_ON, 'en')]: [NOT_SURE, DONT_THINK], [at(F_TEN, 'en')]: [NOT_SURE, DONT_THINK, LETS], [at(F_BEACH, 'en')]: [NOT_SURE, DONT_THINK],
    };
    const d = day('en');
    for (const [i, r] of quickRounds(d)) {
      const wrong = r.options.filter((o) => !o.correct).map((o) => strip(o.itemId));
      expect(wrong, `step ${i}`).not.toContain(accepted(r));
      for (const fair of FAIR[heardIn(d, r)] ?? []) expect(wrong, `step ${i} “${heardIn(d, r)}”`).not.toContain(fair);
      // "What do you think?" — a decision is not an opinion, but it is close: never the wrong option there
      if (strip(r.promptItemId) === 'reply.opin.boat-offer') expect(wrong).not.toContain(LETS);
    }
    // the conversation's misses follow the same rule
    for (const lang of LANGS) for (const n of scene(day(lang)).nodes.filter((x) => x.who === 'you')) {
      const ok = strip(n.choices!.find((c) => c.correct)!.itemId);
      const miss = strip(n.choices!.find((c) => !c.correct)!.itemId);
      if (ok === DONT_THINK) expect([EXPENSIVE, NOT_SURE, LETS], lang).not.toContain(miss);
      if (ok === NOT_SURE) expect([LETS, DONT_THINK], lang).not.toContain(miss);
      if (ok === LETS) expect([NOT_SURE, DONT_THINK], lang).not.toContain(miss);
    }
  });
  it('every option anywhere is a tool said whole (the hesitation as its reusable core) — or, in the final, the reason with the museum\'s own fact; a friend\'s line is never an answer', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const allowed = [...TOOLS.map((id) => TOOL_SAID[id]![IX[lang]]), F_TWENTY[IX[lang]]];
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(allowed, `${lang} ${said(d, o)}`).toContain(said(d, o));
    }
  });
  it('sentences: the seven learner lines, the friend\'s seven answered lines whole, and the two the checkpoints reuse — five short friend lines archived', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.items.map((i) => strip(i.id)).sort(), lang).toEqual([
        'phrase.opin.because', 'phrase.opin.dont-like-it', 'phrase.opin.dont-think-so', 'phrase.opin.i-like-it', 'phrase.opin.i-think-expensive', 'phrase.opin.lets-do-it', 'phrase.opin.not-sure', 'phrase.opin.of-course', 'phrase.opin.thats-strange',
        'reply.opin.boat-offer', 'reply.opin.come-on', 'reply.opin.free-at-six', 'reply.opin.good-price', 'reply.opin.heat-coming', 'reply.opin.walking-tour', 'reply.opin.why',
      ]);
      expect(RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'opinions-reactions').map((r) => strip(r.id)), lang).toEqual([
        'reply.opin.what-do-you-think', 'reply.opin.really', 'reply.opin.thats-true', 'reply.opin.do-you-like-it', 'reply.opin.are-you-coming',
      ]);
      const live = new Set(BOOTCAMP_PLAN.flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items.map((i) => i.id)));
      for (const r of RETIRED_SENTENCES[lang].filter((x) => x.retiredFrom === 'opinions-reactions')) expect(live.has(r.id), `${lang} ${r.id}`).toBe(false);
    }
  });
});

describe('🎟️ PICK A TOUR — the information gap: a fact appears only once it is heard (12–19)', () => {
  it('the opening is two short lines — no phrase list, no grammar, no fact of either tour', () => {
    for (const lang of LANGS) {
      const b = day(lang).steps[0] as Extract<BootcampStep, { kind: 'talk' }>;
      expect(b.kind).toBe('talk');
      expect(b.body.map((x) => x.en).join('\n')).toBe('Your friend has two tour ideas.\nSay what you think — and decide together.');
      expect(b.title.en).toBe('Mission 23: Opinions, Feelings & Reactions');
      expect(JSON.stringify(b), lang).not.toMatch(/50|fifty|hour|free|06|six|heat|boat|walking|grammar|דקדוק/i);
    }
  });
  it('12. the board starts with NO fact and NO identity: two anonymous options (Option 1 · Option 2), every row "?" — no tour name, no tour icon, in any language', () => {
    expect(splitTimeBoard(`🎟️ PICK A TOUR ¦ ${pickATour(TOUR_STAGES.start)[1]} ¦ Go`)!.plan!.map((c) => [c.day, c.rows.map((r) => r.text)])).toEqual([
      ['1️⃣ Option 1', ['💶 ?', '⏱️ ?', '🧑 Friend ?', '💭 ?']],
      ['2️⃣ Option 2', ['💶 ?', '🕕 ?', '⏱️ ?', '💭 ?']],
    ]);
    expect(pickATour(TOUR_STAGES.start)[0]).toMatch(/^1️⃣ אפשרות 1: .* ‖ 2️⃣ אפשרות 2: /);
    for (const t of pickATour(TOUR_STAGES.start)) { expect(t).not.toMatch(BOAT_ID); expect(t).not.toMatch(WALK_ID); }
    for (const lang of LANGS) {
      const d = day(lang);
      // the opening, and the first card screen's own title and board — everything but the card that introduces the boat
      const opening = d.steps[0]!;
      const first = d.steps[1] as Extract<BootcampStep, { kind: 'prime' }>;
      for (const t of [JSON.stringify(opening), first.label?.he, first.label?.en, first.intro?.he, first.intro?.en]) { expect(t, lang).not.toMatch(BOAT_ID); expect(t, lang).not.toMatch(WALK_ID); }
      expect(boards(d)[0]![3], lang).toEqual(['1️⃣ Option 1', '2️⃣ Option 2']);
    }
    const html = renderToStaticMarkup(createElement(HotelStaySummary, { text: `🎟️ PICK A TOUR ¦ ${pickATour(TOUR_STAGES.start)[1]} ¦ Go` }));
    expect(html.match(/data-known="false"/g)).toHaveLength(8);
    for (const lang of LANGS) {
      const [first] = boards(day(lang));
      expect(first![0], lang).toBe(1); // on the very first card screen, before anything is heard
      expect([...first![1], ...first![2]].every((r) => r.includes('?')), lang).toBe(true);
    }
  });
  it('the tours are named only once the friend introduces them: 🚤 Boat tour right after "Look — a boat tour, fifty euros…" · 🚶 Walking tour right after "…Look at this one — a walking tour…" — never before, never taken back', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const boat = firstNamed(d, '🚤 Boat tour');
      const walk = firstNamed(d, '🚶 Walking tour');
      expect(boat, lang).toBe(primeAt(d, 'opin.line.boat') + 1); // the first board after the card that introduces it
      expect(walk, lang).toBe(primeAt(d, 'opin.line.walking') + 1);
      for (const [i, , , h] of boards(d)) {
        expect(h[0], `${lang} step ${i}`).toBe(i < boat ? '1️⃣ Option 1' : '🚤 Boat tour');
        expect(h[1], `${lang} step ${i}`).toBe(i < walk ? '2️⃣ Option 2' : '🚶 Walking tour');
      }
      // before the boat card: nothing names or shows the boat; before the walking card: nothing names or shows the walking tour
      for (const s of d.steps.slice(0, primeAt(d, 'opin.line.boat'))) expect(JSON.stringify(s), lang).not.toMatch(BOAT_ID);
      for (const s of d.steps.slice(0, primeAt(d, 'opin.line.walking'))) expect(JSON.stringify(s), lang).not.toMatch(WALK_ID);
      const second = d.steps[primeAt(d, 'opin.line.walking')] as Extract<BootcampStep, { kind: 'prime' }>;
      for (const t of [second.label?.he, second.label?.en, second.intro?.he, second.intro?.en]) expect(t, lang).not.toMatch(WALK_ID);
    }
  });
  it('the reveal timing of every fact is unchanged by the anonymous board: €50 · 1 hour · FREE · 06:00 · 2 hours at the same steps as before', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect([firstShown(d, '💶 €50'), firstShown(d, '⏱️ 1 hour'), firstShown(d, '💰 Free'), firstShown(d, '🕕 06:00'), firstShown(d, '⏱️ 2 hours')], lang).toEqual([2, 6, 8, 8, 10]);
    }
  });
  it('13–18. each fact reaches the board only AFTER it is heard (or, the hour, used): €50 · 1 hour · FREE · 06:00 · 2 hours — and no step before its card says it (artwork counts: no picture carries one)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const reasonAt = quickRounds(d, 0, dialogueAt(d)).find(([, r]) => accepted(r) === BECAUSE)![0];
      expect(firstShown(d, '💶 €50'), lang).toBeGreaterThan(primeAt(d, 'opin.line.boat'));
      expect(firstShown(d, '⏱️ 1 hour'), lang).toBeGreaterThan(reasonAt);
      expect(firstShown(d, '💰 Free'), lang).toBeGreaterThan(d.steps.findIndex(isFreeCheck));
      expect(firstShown(d, '🕕 06:00'), lang).toBeGreaterThan(d.steps.findIndex(isFreeCheck));
      expect(firstShown(d, '⏱️ 2 hours'), lang).toBeGreaterThan(primeAt(d, 'opin.line.come-on'));
      // and never in any step before the card that says it (labels, tiles, prompts, pictures)
      const FACTS: [string, RegExp][] = [
        ['opin.line.boat', /€50|fifty|cincuenta|cinquante|חמישים|50 יורו/i],
        ['opin.line.free-six', /\bfree\b|gratis|gratuit|בחינם|💰|06:00|\bsix\b|seis|six heures|בשש|heat|calor|chaleur|החום|☀️/i],
        ['opin.line.come-on', /2 hours|two hours|dos horas|deux heures|שעתיים/i],
      ];
      for (const [card, fact] of FACTS) for (const s of d.steps.slice(0, primeAt(d, card))) expect(JSON.stringify(s), `${lang} ${card}`).not.toMatch(fact);
    }
    expect(M23_PROPS['pick-a-tour'].image).toBeUndefined();
    // The decision cards share neutral discussion art, never an early agreement or success scene.
    expect(M23_SLOTS.decision.image).toBe(M23_SLOTS['friend-discussion'].image);
  });
  it('15. the walking tour reveals progressively: 👍 you like it → 💰 free + 🕕 06:00 → 🤔 maybe → ⏱️ 2 hours → ✅ let\'s do it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const order = ['👍 You like it', '💰 Free', '🤔 Maybe', '⏱️ 2 hours', '✅ Let’s do it'].map((row) => firstShown(d, row));
      expect(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1]!)), `${lang} ${order}`).toBe(true);
      expect(firstShown(d, '🕕 06:00'), lang).toBe(firstShown(d, '💰 Free'));
    }
  });
  it('19. the decision progresses semantically — 🚤 ? → too expensive → 👎 NO; 🚶 ? → 👍 → 🤔 MAYBE → ✅ YES — never back, and only after the learner\'s own line', () => {
    const BOAT = ['💭 ?', '💭 Too expensive', '👎 No'];
    const WALK = ['💭 ?', '👍 You like it', '🤔 Maybe', '✅ Let’s do it'];
    for (const lang of LANGS) {
      const d = day(lang);
      const b = boards(d).map(([, boat, walk]) => [BOAT.indexOf(boat.at(-1)!), WALK.indexOf(walk.at(-1)!)]);
      for (const [x, y] of b) { expect(x, lang).toBeGreaterThanOrEqual(0); expect(y, lang).toBeGreaterThanOrEqual(0); }
      for (let i = 1; i < b.length; i++) { expect(b[i]![0], lang).toBeGreaterThanOrEqual(b[i - 1]![0]!); expect(b[i]![1], lang).toBeGreaterThanOrEqual(b[i - 1]![1]!); }
      expect(b[0], lang).toEqual([0, 0]);
      expect(b.at(-1), lang).toEqual([2, 3]);
      // each move follows the line that makes it: the opinion, the reason, the hesitation, the decision
      const after = (id: string) => quickRounds(d, 0, dialogueAt(d)).find(([, r]) => accepted(r) === id)![0];
      expect(firstShown(d, '💭 Too expensive'), lang).toBeGreaterThan(after(EXPENSIVE));
      expect(firstShown(d, '👎 No'), lang).toBeGreaterThan(after(BECAUSE));
      expect(firstShown(d, '🤔 Maybe'), lang).toBeGreaterThan(after(NOT_SURE));
      expect(firstShown(d, '✅ Let’s do it'), lang).toBeGreaterThan(after(LETS));
    }
  });
  it('the reaction ladder is one semantic system: 👎 NO · 🤔 MAYBE · 👍/✅ YES — mapped to the tools that say them', () => {
    expect(pickATour(TOUR_STAGES.done)[1]).toBe('🚤 Boat tour: 💶 €50 / ⏱️ 1 hour / 🧑 Friend 👍 good price / 👎 No ‖ 🚶 Walking tour: 💰 Free / 🕕 06:00 / ⏱️ 2 hours / ✅ Let’s do it');
    expect(pickATour(TOUR_STAGES.done)[0]).toBe('🚤 סיור בסירה: 💶 50 יורו / ⏱️ שעה אחת / 🧑 החבר 👍 מחיר טוב / 👎 לא ‖ 🚶 סיור רגלי: 💰 בחינם / 🕕 06:00 / ⏱️ שעתיים / ✅ הולכים על זה');
  });
});

describe('NO HELP — exactly the five tools (34)', () => {
  it('34. straight after the conversation: one speed run of five — the offer · the disagreement · why · are you coming · come on — no meaning, no card, no board; never like / strange / tired', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const run = d.steps.slice(dialogueAt(d) + 1, videoAt(d));
      expect(run.map((s) => s.kind), lang).toEqual(['quickReply']);
      const qr = run[0] as QR;
      expect(qr.challenge, lang).toBe(true);
      expect(qr.label, lang).toBeUndefined();
      for (const r of qr.rounds) { expect(r.situation, lang).toBeUndefined(); expect(r.npc, lang).toBeUndefined(); }
      expect(qr.rounds.map((r) => [strip(r.promptItemId), accepted(r)]), lang).toEqual([['reply.opin.boat-offer', EXPENSIVE], ['reply.opin.good-price', DONT_THINK], ['reply.opin.why', BECAUSE], ['reply.opin.heat-coming', NOT_SURE], ['reply.opin.come-on', LETS]]);
      for (const r of qr.rounds) for (const o of r.options) expect([LIKE, STRANGE], lang).not.toContain(strip(o.itemId));
      expect(JSON.stringify(qr), lang).not.toMatch(/tired|cansado|fatigué/);
    }
  });
});

describe('THE FINAL — ANOTHER PLAN: the same social system, a changed proposal (35–38)', () => {
  it('35. after the video: ONE quick reply of five — not the conversation again: no boat, €50, one hour, walking tour, free, 06:00, two hours or heat, anywhere in it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const after = d.steps.slice(videoAt(d) + 1);
      expect(after.map((s) => s.kind), lang).toEqual(['quickReply', 'receipt', 'summary']);
      const qr = after[0] as QR;
      expect(JSON.stringify(qr), lang).not.toMatch(/boat|bateau|barco|€50|fifty|cincuenta|cinquante|one hour|una hora|une heure|walking|à pied|a pie|\bfree\b|gratis|gratuit|06:00|\bsix\b|seis|two hours|dos horas|deux heures|heat|calor|chaleur/i);
      const lines = LOCKED[lang].map((l) => l.slice(5));
      for (const r of qr.rounds) if (r.npc) expect(lines, lang).not.toContain(r.npc.en);
    }
  });
  it('36. the final uses only verified-prior or taught details — the museum, tomorrow morning, ten / twenty, minutes, the beach, near my hotel — every word of it prepared', () => {
    const DETAIL: Record<CoverageLang, string[]> = { en: ['museum', 'tomorrow', 'morning', 'ten', 'twenty', 'minutes', 'beach', 'near', 'my', 'hotel'], es: ['museo', 'mañana', 'diez', 'veinte', 'minutos', 'playa', 'cerca', 'mi', 'hotel'], fr: ['musée', 'demain', 'matin', 'dix', 'vingt', 'minutes', 'plage', 'près', 'mon', 'hôtel'] };
    for (const lang of LANGS) {
      for (const w of DETAIL[lang]) expect(learnedBefore(lang, 23).words.has(w), `${lang} ${w}`).toBe(true);
      const d = day(lang);
      expect(unpreparedWords(d, learnedBefore(lang, 23).words, lang).filter((u) => u.includes(`step ${videoAt(d) + 2} `)), lang).toEqual([]);
    }
  });
  it('37. a changed context to follow: another day, two other plans (🏛️ museum → 🏖️ beach), another arc (🤔 MAYBE → 👎 NO → ✅ YES on the other plan), the reason with a new fact', () => {
    expect(anotherPlan[1]).toBe('🏛️ Museum: ⏱️ 20 min / 💭 ? ‖ 🏖️ Beach: 💭 ?');
    expect(splitTimeBoard(`🎟️ ANOTHER PLAN ¦ ${anotherPlan[1]} ¦ Go`)!.plan!.map((c) => c.day)).toEqual(['🏛️ Museum', '🏖️ Beach']);
    for (const lang of LANGS) {
      const qr = finalRun(day(lang));
      expect(qr.label!.en, lang).toContain(anotherPlan[1]);
      expect(qr.rounds.map(accepted), lang).toEqual([NOT_SURE, EXPENSIVE, DONT_THINK, BECAUSE, LETS]);
      expect(qr.rounds.map(accepted), lang).not.toEqual(noHelp(day(lang)).rounds.map(accepted)); // not the canonical order
      expect(qr.rounds.map((r) => r.npc?.en ?? strip(r.promptItemId)), lang).toEqual([at(F_MUSEUM, lang), at(F_TEN, lang), at(F_GOOD, lang), 'reply.opin.why', at(F_BEACH, lang)]);
      expect(qr.rounds[3]!.options.find((o) => o.correct)!.text, lang).toBe(F_TWENTY[IX[lang]]);
      for (const t of [at(F_MUSEUM, lang), at(F_TEN, lang), at(F_GOOD, lang), at(F_BEACH, lang)]) expect(LOCKED[lang].map((l) => l.slice(5)), lang).not.toContain(t);
    }
  });
  it('38. the final requires no untaught production: every answer is one of the five tools (the reason with the museum\'s fact) — never "I think it\'s a good price", never a new opinion phrase', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const qr = finalRun(d);
      for (const r of qr.rounds) for (const o of r.options) expect([...TOOLS.map((id) => TOOL_SAID[id]![IX[lang]]), F_TWENTY[IX[lang]]], lang).toContain(said(d, o));
    }
    for (const t of speakable(day('en'))) expect(t).not.toMatch(/I love it|I hate it|sounds good|sounds bad|I agree|you're right|probably|maybe not/i);
  });
});

describe('bloat guards — one decision, not a lesson (7–11, 47–50)', () => {
  it('10. INTERACTION BUDGET: 17 meaningful interactions (hard ceiling 20): 7 teaching / comprehension · 5 no help · 5 final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(interactions(d), lang).toBe(17);
      expect(interactions(d), lang).toBeLessThanOrEqual(20);
      expect(interactions({ ...d, steps: d.steps.slice(0, dialogueAt(d)) }), lang).toBe(7);
      expect(interactions({ ...d, steps: d.steps.slice(dialogueAt(d) + 1, videoAt(d)) }), lang).toBe(5);
      expect(interactions({ ...d, steps: d.steps.slice(videoAt(d) + 1) }), lang).toBe(5);
      // no card bloat: three card screens (at most eight lines each), never two in a row, each followed by an action
      expect(stepsOf(d, 'prime').map((p) => p.words.length), lang).toEqual([6, 5, 3]);
      d.steps.forEach((s, i) => { if (s.kind === 'prime') expect(['quickReply', 'visualMatch'], `${lang} step ${i}`).toContain(d.steps[i + 1]!.kind); });
    }
  });
  it('11. a successful run costs at most 60 taps — 54: one tap per screen, two per answer', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const turns = cinematicTranscript(scene(d)).filter((l) => l.who === 'you').length;
      const screens = d.steps.filter((s) => s.kind === 'talk' || s.kind === 'prime' || s.kind === 'receipt').length;
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBe(54);
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBeLessThanOrEqual(60);
      expect(stepsOf(d, 'receipt'), lang).toHaveLength(2); // the board before the conversation, and the result — no other passive card
    }
  });
  it('7. no grammar: no "I think + clause", no "too + adjective", no because clause, no negative form, no tense — anywhere the learner reads', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(appCopy(d), lang).not.toMatch(GRAMMAR);
      expect(stepsOf(d, 'tool').length + stepsOf(d, 'replies').length + stepsOf(d, 'quiz').length + stepsOf(d, 'swipe').length + stepsOf(d, 'matchPairs').length + stepsOf(d, 'ambush').length + stepsOf(d, 'miniMap').length + stepsOf(d, 'swap').length, lang).toBe(0);
    }
  });
  it('8. no sentence builder', () => { for (const lang of LANGS) expect(stepsOf(day(lang), 'sentenceBuilder'), lang).toHaveLength(0); });
  it('9. no separate Flex Round: no transfer-only step, no "flex" copy — the changing decision and ANOTHER PLAN are the transfer', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(/flex|גמיש|🔁/i);
    }
  });
  it('no vocabulary deck: no emotion, opinion-adjective, tour, time or price list — one conversation', () => {
    for (const lang of LANGS) for (const t of speakable(day(lang))) expect(t, lang).not.toMatch(/\b(happy|sad|angry|boring|amazing|terrible|cheap|bus tour|bike tour|o'clock|half past|feliz|triste|aburrido|barato|heureux|ennuyeux|pas cher)\b/i);
  });
  it('47–50. no score, no XP, no streak, no timer', () => {
    for (const lang of LANGS) {
      expect(appCopy(day(lang)), lang).not.toMatch(SCOREBOARD);
      expect(appCopy(day(lang)), lang).not.toMatch(/\bXP\b/);
      expect(appCopy(day(lang)), lang).not.toMatch(/streak|רצף/i);
      expect(appCopy(day(lang)), lang).not.toMatch(/timer|seconds|טיימר|שניות/i);
    }
    expect(PICK_A_TOUR.join(' ')).not.toMatch(SCOREBOARD);
  });
});

describe('the result — 🎟️ PICK A TOUR', () => {
  it('the tour picked — and another plan handled — no score', () => {
    expect(PICK_A_TOUR[1]).toBe('🎟️ PICK A TOUR ¦ 🚤 Boat tour: 💶 €50 / ⏱️ 1 hour / 🧑 Friend 👍 good price / 👎 No ‖ 🚶 Walking tour: 💰 Free / 🕕 06:00 / ⏱️ 2 hours / ✅ Let’s do it ¦ You gave an opinion, disagreed, said why, hesitated — and decided. With another plan too.');
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.at(-2)!.kind, lang).toBe('receipt');
      expect(JSON.stringify(d.steps.at(-2)), lang).toContain('and decided');
      expect(d.steps.at(-1)!.kind, lang).toBe('summary');
    }
  });
});

describe('the supported conversation — once (44), audio never blocks (45)', () => {
  it('44. the conversation runs ONCE, supported (not cold): translations on, every line glossed — after everything is taught', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(stepsOf(d, 'dialogue').map((s) => s.dialogueId), lang).toEqual([SCENE]);
      expect(scene(d).cold, lang).toBeUndefined();
      for (const l of cinematicTranscript(scene(d))) { expect(l.he, lang).toBeTruthy(); if (lang !== 'en') expect(l.tr?.en, lang).toBeTruthy(); }
      expect(dialogueAt(d), lang).toBeGreaterThan(primeAt(d, 'opin.line.great'));
    }
  });
  afterEach(() => vi.unstubAllGlobals());
  it('45. every answered line of the friend shows the choices AT ONCE, while its audio plays in parallel', async () => {
    for (const lang of LANGS) {
      const d = scene(day(lang));
      const answered = d.nodes.filter((n) => answersFollow(d, n));
      expect(answered.length, lang).toBe(14); // seven lines + seven slow re-asks
      for (const n of answered) {
        const calls: string[] = [];
        let finish: (r: SpeakResult) => void = () => undefined;
        runNpcBeat(d, n, { speak: () => { calls.push('speak'); return new Promise<SpeakResult>((r) => { finish = r; }); }, go: (next) => calls.push(`go:${next}`), end: () => calls.push('end'), later: (fn) => fn(), cancelled: () => false });
        expect(calls, `${lang} ${n.id}`).toEqual(['speak', `go:${n.next}`]);
        finish('ended'); await Promise.resolve();
      }
    }
  });
  it('45. answering mid-line stops the friend\'s line: your answer replaces it — nothing overlaps', async () => {
    class U { text: string; lang = ''; rate = 1; voice: unknown = null; volume = 1; onend: (() => void) | null = null; onerror: ((e: { error: string }) => void) | null = null; constructor(t: string) { this.text = t; } }
    const synth = { speaking: false, current: null as U | null, getVoices: () => [{ name: 'Samantha', lang: 'en-US', localService: true, default: true }], addEventListener() {}, removeEventListener() {}, resume() {},
      cancel() { const u = this.current; this.speaking = false; this.current = null; u?.onerror?.({ error: 'canceled' }); }, speak(u: U) { this.current = u; this.speaking = true; } };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', U);
    vi.resetModules();
    const tts = await import('../../shared/audio/tts.js');
    const q = tts.speak(N_HEAT[0], 'en');
    void tts.speak("Maybe. I'm not sure.", 'en');
    expect(await q).toBe('interrupted');
    expect(synth.current?.text).toBe("Maybe. I'm not sure.");
    tts.cancelSpeech();
  });
  it('the miss is asked again SLOWLY — a real beat of the conversation (once per turn)', () => {
    for (const lang of LANGS) expect(scene(day(lang)).nodes.filter((n) => n.slow).length, lang).toBe(7);
  });
});

describe('serialisable state (46)', () => {
  it('the PICK A TOUR state serialises, and restoring it never shows a fact early', () => {
    for (const s of Object.values(TOUR_STAGES)) {
      const back = JSON.parse(JSON.stringify(tourState(s))) as ReturnType<typeof tourState>;
      expect(back).toEqual(tourState(s));
      expect(back.boat.tour !== null).toBe(s.boat.named);
      expect(back.walk.tour !== null).toBe(s.walk.named);
      expect(back.boat.price !== null).toBe(s.boat.price);
      expect(back.boat.hours !== null).toBe(s.boat.hour);
      expect(back.walk.price !== null).toBe(s.walk.free);
      expect(back.walk.starts !== null).toBe(s.walk.six);
      expect(back.walk.hours !== null).toBe(s.walk.hours);
    }
    expect(tourState(TOUR_STAGES.start)).toEqual({ boat: { tour: null, price: null, hours: null, friend: null, you: 'open' }, walk: { tour: null, price: null, starts: null, hours: null, you: 'open' } });
    expect(tourState(TOUR_STAGES.done)).toEqual({ boat: { tour: 'boat', price: 50, hours: 1, friend: 'good-price', you: 'no' }, walk: { tour: 'walking', price: 0, starts: '06:00', hours: 2, you: 'yes' } });
    for (const lang of LANGS) { const d = day(lang); expect(JSON.parse(JSON.stringify(d))).toEqual(d); }
  });
});

describe('coverage: every meaningful chunk, accounted for (42)', () => {
  it('every chunk is really in the frozen conversation, and the chunks account for every word of it', () => {
    for (const lang of LANGS) {
      const lines = LOCKED[lang].map((l) => l.slice(5));
      for (const c of M23_CONCEPTS) expect(lines.some((l) => hasChunk(l, c.chunk[lang])), `${lang} ${c.id}`).toBe(true);
      const known = new Set(M23_CONCEPTS.flatMap((c) => plain(c.chunk[lang]).trim().split(' ')));
      for (const l of lines) for (const w of plain(l).trim().split(' ')) expect(known.has(w), `${lang}: “${w}” in “${l}”`).toBe(true);
    }
  });
  for (const lang of LANGS) it(`42. ${lang}: every chunk is COVERED here, VERIFIED PRIOR or CONTEXT ONLY — the five tools and the friend's key lines always covered`, () => {
    const prior = learnedBefore(lang, 23);
    const rows = coverageOf(day(lang), lang, M23_CONCEPTS);
    for (const row of rows) if (!prior.knowsChunk(M23_CONCEPTS.find((x) => x.id === row.id)!.chunk[lang]) && !M23_CONTEXT_ONLY.includes(row.id)) expect(row.covered, `${lang} ${row.id}: ${row.why}`).toBe(true);
    expect([...M23_CONTEXT_ONLY]).toEqual(['thats-true', 'this-one', 'walking-tour', 'do-you-like-it', 'yes-i-like-it', 'great', 'see-you-at-six']);
    for (const id of M23_CONTEXT_ONLY) expect(rows.find((r) => r.id === id)!.total, `${lang} ${id} still met`).toBeGreaterThanOrEqual(1);
    for (const id of ['too-expensive', 'dont-think-so', 'because', 'not-sure', 'lets-do-it', 'what-do-you-think', 'good-price', 'why', 'its-free', 'starts-at-six', 'heat', 'are-you-coming', 'two-hours-free']) {
      expect(rows.find((r) => r.id === id)!.covered, `${lang} ${id}`).toBe(true);
    }
  });
  it('a card is a teaching encounter; a board or a quick reply never is', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const e of teachingEncounters(d)) expect(d.steps[e.step]!.kind, lang).toBe('prime');
    }
  });
});

describe('visuals, the companion and video', () => {
  it('the arc', () => {
    const kinds = day('en').steps.map((s) => (s.kind === 'video' ? `video:${s.mode}` : (s.kind === 'quickReply' || s.kind === 'visualMatch') && s.challenge ? `${s.kind}:speed` : s.kind));
    expect(kinds).toEqual([
      'talk',
      'prime', 'quickReply', 'visualMatch', 'quickReply', 'quickReply', // 🚤 the offer → opinion · what does your friend think? · disagree · why → because
      'prime', 'visualMatch', 'quickReply', // 🚶 "free" here · are you coming? → maybe
      'prime', 'quickReply', 'receipt', // ✅ come on → let's do it
      'dialogue',
      'quickReply:speed',
      'video:again',
      'quickReply', 'receipt', 'summary',
    ]);
  });
  it('visual slots: production artwork exists; every fact and the decision stay deterministic UI', () => {
    expect(Object.keys(M23_SLOTS)).toEqual(['boat-tour', 'walking-tour', 'friend-discussion', 'decision']);
    expect(Object.keys(M23_PROPS)).toEqual(['pick-a-tour']);
    for (const slot of Object.values(M23_SLOTS)) {
      expect(slot.emoji).toBeTruthy();
      expect(slot.image).toBeTruthy();
      expect(existsSync(fileURLToPath(new URL(`../../../public/${slot.image}`, import.meta.url)))).toBe(true);
    }
    expect(M23_PROPS['pick-a-tour'].image).toBeUndefined();
    const manifest = readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION23_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
    expect(manifest).toMatch(/Status: READY/);
    for (const key of [...Object.keys(M23_SLOTS), ...Object.keys(M23_PROPS)]) expect(manifest, key).toContain(`\`${key}\``);
  });
  it('every card picture comes from a slot, the same in every language', () => {
    const looks = new Set(Object.values(M23_SLOTS).map((s) => s.image ?? s.emoji));
    const pics = (lang: CoverageLang) => cardsOf(day(lang)).map((w) => [w.key, w.image ?? w.emoji]);
    for (const lang of LANGS) for (const [key, pic] of pics(lang)) expect(looks, `${lang} ${key}`).toContain(pic);
    expect(pics('es')).toEqual(pics('en'));
    expect(pics('fr')).toEqual(pics('en'));
  });
  it('the companion introduces the first board as the friend\'s opinion — never the learner\'s answer', () => {
    const d = day('en');
    expect(coachFor(d.steps, d.steps.findIndex((s) => s.kind === 'visualMatch'), BOOTCAMP_PLAN[22]!.id)!.line.en).toBe('Listen — and tap what your friend thinks.');
  });
  it('video: the standard resolver ({lang}_23.mp4) — no Mission 23 file in any language today, so the step is safely skipped; replay keeps progress', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const video = missionVideo(lang, BOOTCAMP_PLAN[22]!.day);
      expect(Boolean(video), lang).toBe(existsSync(fileURLToPath(new URL(`../../../public/videos/${lang}/${lang}_23.mp4`, import.meta.url))));
      expect(d.steps.filter((s) => s.kind === 'video').map((s) => (s as { mode: string }).mode)).toEqual(['again']);
      const phases = missionPhases(d);
      for (let i = phases.practiceStart; i < d.steps.length; i++) {
        const kind = d.steps[i]!.kind;
        expect(practiceReplay({ hasVideo: Boolean(video), hasConversation: true, stepKind: kind, index: i })).toBe(video ? (kind === 'video' ? null : 'watch') : (i === 0 ? 'listen' : null));
      }
    }
  });
  it('the friend\'s lines that the cards gloss are the locked ones (walking tour, free, heat, come on)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const [key, line] of [['opin.line.walking', N_WALKING], ['opin.line.free-six', N_FREE_SIX], ['opin.line.heat', N_HEAT], ['opin.line.come-on', N_COME_ON]] as const) {
        expect(cardsOf(d).find((w) => w.key === key)!.text, `${lang} ${key}`).toBe(at(line, lang));
      }
    }
  });
});
