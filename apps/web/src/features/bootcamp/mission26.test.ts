import { afterEach, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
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
import { M26_CLASS, M26_CONCEPTS, M26_CONTEXT_ONLY, type M26Class } from './mission26Coverage.js';
import { missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import {
  ALLERGY_TILES, ANOTHER_PHARMACY, CARD_TITLE, DOSE_TILES, FINAL_DOSE_TILES, F_ALLERGIES, F_DOSE, F_ELSE, F_HELP, F_HERE, M26_PROPS, M26_SLOTS, N_ALLERGIES, N_BETTER, N_DOSE, N_ELSE,
  N_INSTRUCTIONS, N_MATTER, N_MAY_HELP, PHARMACY_READY, PHARMACY_STAGES, SAID, TOOLS, Y_ALLERGIC, Y_COLD, Y_HOW_OFTEN, pharmacyCard, type PharmacyState,
} from './practicePharmacy.js';
import { validatePracticeStep } from './practiceEngines.js';
import { WORD_SENSES, auditWords, learnedBefore, missionContent, senseOf, senseWords, teachingEncounters, unpreparedChunks, unpreparedWords } from './priorLearning.js';
import { checkpointTransfer } from './checkpointAudit.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { RETIRED_SENTENCES } from './retired.js';
import type { L4 } from './author.js';
import type { SpeakResult } from '../../shared/audio/tts.js';
import type { VideoManifest } from '../videos/videoConvention.js';
import type { BootcampDayContent, BootcampStep } from './types.js';

/**
 * Mission 26 — Pharmacy & Health: ONE SHORT PHARMACY VISIT. Say the problem → the safety check → ask how often →
 * understand the instruction → ask for one more thing → ✅ PHARMACY READY. Four production lines said whole; the
 * pharmacist's safety question and instruction are COMPREHENSION (a card and one meaning tap each); "This may help.",
 * "Please follow the instructions." and "Feel better soon!" are CONTEXT ONLY. A 💊 PHARMACY CARD reveals each fact only
 * once it is said. No grammar, no builder, no Flex, no deck, no medical advice. Numbered tests follow the brief (1–78).
 */
const LANGS = ['en', 'es', 'fr'] as const;
const IX = { en: 0, fr: 1, es: 2 } as const;
const day = (lang: CoverageLang, n = 26): BootcampDayContent => missionContent(lang, n);
const strip = (id: string | undefined): string => (id ?? '').replace(/^[a-z]{2}\./, '');
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const stepsOf = <K extends BootcampStep['kind']>(d: BootcampDayContent, kind: K): Extract<BootcampStep, { kind: K }>[] => d.steps.filter((s): s is Extract<BootcampStep, { kind: K }> => s.kind === kind);
const text = (d: BootcampDayContent, id: string | undefined): string => d.items.find((i) => i.id === id)?.text ?? '';
const script = (lang: CoverageLang): string[] => cinematicTranscript(day(lang).dialogues['pharmacy']!).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`);
type QR = Extract<BootcampStep, { kind: 'quickReply' }>;
type VM = Extract<BootcampStep, { kind: 'visualMatch' }>;
type Round = QR['rounds'][number];
const accepted = (r: Round): string => strip(r.options.find((o) => o.correct)!.itemId);
const said = (d: BootcampDayContent, o: Round['options'][number]): string => o.text ?? text(d, o.itemId);
const heardIn = (d: BootcampDayContent, r: Round): string => r.npc?.en ?? (r.situation ? `situation:${r.situation.en}` : text(d, r.promptItemId));
const cardsOf = (d: BootcampDayContent) => stepsOf(d, 'prime').flatMap((p) => p.words);
const primeAt = (d: BootcampDayContent, key: string): number => d.steps.findIndex((s) => s.kind === 'prime' && s.words.some((w) => w.key === key));
const videoAt = (d: BootcampDayContent): number => d.steps.findIndex((s) => s.kind === 'video' && s.mode === 'again');
const dialogueAt = (d: BootcampDayContent): number => d.steps.findIndex((s) => s.kind === 'dialogue');
const at = (x: L4, lang: CoverageLang): string => x[IX[lang]];
const tilesAre = (tiles: { id: string }[]) => (s: BootcampStep): s is VM => s.kind === 'visualMatch' && s.tiles.length === tiles.length && s.tiles.every((t, i) => t.id === tiles[i]!.id);
const isAllergyCheck = tilesAre(ALLERGY_TILES);
const isDoseCheck = tilesAre(DOSE_TILES);
const isFinalDose = tilesAre(FINAL_DOSE_TILES);
const interactions = (d: BootcampDayContent): number => d.steps.reduce((k, s) => k + (s.kind === 'quickReply' || s.kind === 'miniMap' || s.kind === 'visualMatch' || s.kind === 'sentenceBuilder' || s.kind === 'swap' ? s.rounds.length
  : s.kind === 'replies' ? s.replyIds.length : s.kind === 'matchPairs' ? s.pairs.length : s.kind === 'quiz' ? 1 : 0), 0);
const quickRounds = (d: BootcampDayContent, from = 0, to = d.steps.length) => d.steps.slice(from, to).flatMap((s, i) => (s.kind === 'quickReply' ? s.rounds.map((r) => [from + i, r] as const) : []));
const phaseOf = (d: BootcampDayContent, i: number): 'teaching' | 'no help' | 'final' => (i < dialogueAt(d) ? 'teaching' : i < videoAt(d) ? 'no help' : 'final');
const noHelp = (d: BootcampDayContent): QR => d.steps.slice(dialogueAt(d) + 1, videoAt(d)).find((s) => s.kind === 'quickReply') as QR;
const finalSteps = (d: BootcampDayContent): BootcampStep[] => d.steps.slice(videoAt(d) + 1).filter((s) => s.kind === 'quickReply' || s.kind === 'visualMatch');
const finalRounds = (d: BootcampDayContent) => quickRounds(d, videoAt(d) + 1);
const prior = (lang: CoverageLang) => learnedBefore(lang, 26);
const after = (lang: CoverageLang) => learnedBefore(lang, 27);
const [HEADACHE, ALLERGIC, HOW_OFTEN, COLD] = TOOLS;
const THANK_YOU = 'phrase.recovery.thank-you';
const CARD: Record<string, string> = { [HEADACHE]: 'pharm.line.headache', [ALLERGIC]: 'pharm.line.allergic', [HOW_OFTEN]: 'pharm.line.how-often', [COLD]: 'pharm.line.cold' };

/** The brief's canonical dialogue, after the ONE approved normalisation (the instruction refers to no object) — compared EXACTLY. */
const LOCKED: Record<CoverageLang, string[]> = {
  en: ["NPC: Hello! What's the matter?", 'YOU: I have a headache.', 'NPC: I see. Before I give you anything — any allergies?', "YOU: I'm allergic to penicillin.", 'NPC: Good to know. This may help.', 'YOU: How often do I take it?', 'NPC: Twice a day, after meals. Please follow the instructions.', 'YOU: Thank you!', 'NPC: Is there anything else you need?', 'YOU: Do you have something for a cold?', 'NPC: Here you go. Feel better soon!'],
  es: ['NPC: ¡Hola! ¿Qué le pasa?', 'YOU: Me duele la cabeza.', 'NPC: Entiendo. Antes de darle algo — ¿alguna alergia?', 'YOU: Soy alérgico a la penicilina.', 'NPC: Gracias por decírmelo. Esto puede ayudarle.', 'YOU: ¿Cada cuánto lo tomo?', 'NPC: Dos veces al día, después de las comidas. Siga las instrucciones.', 'YOU: ¡Gracias!', 'NPC: ¿Necesita algo más?', 'YOU: ¿Tienen algo para el resfriado?', 'NPC: Tenga. ¡Que se mejore!'],
  fr: ['NPC: Bonjour ! Qu’est-ce qui ne va pas ?', 'YOU: J’ai mal à la tête.', 'NPC: Je vois. Avant de vous donner quelque chose — des allergies ?', 'YOU: Je suis allergique à la pénicilline.', 'NPC: Bon à savoir. Ceci peut vous aider.', 'YOU: Je le prends tous les combien ?', 'NPC: Deux fois par jour, après les repas. Suivez bien les instructions.', 'YOU: Merci !', 'NPC: Vous avez besoin d’autre chose ?', 'YOU: Vous avez quelque chose pour un rhume ?', 'NPC: Tenez. Bon rétablissement !'],
};
/** The brief's Hebrew support, line by line (normalised the same way). */
const HEBREW = ['שלום! מה קרה?', 'יש לי כאב ראש.', 'הבנתי. לפני שאתן לך משהו — יש אלרגיות?', 'אני אלרגי לפניצילין.', 'טוב לדעת. זה יכול לעזור.', 'כל כמה זמן לוקחים?', 'פעמיים ביום, אחרי הארוחות. תפעל לפי ההוראות.', 'תודה!', 'עוד משהו שאתה צריך?', 'יש לכם משהו לצינון?', 'הנה לך. תרגיש טוב יותר!'];
/** The words the normalisation removed — in every language and in the Hebrew support. */
const OBJECT = /\blabel\b|leaflet|\bnotice\b|prospecto|עלון|תווית/i;
/** Grammar the mission must never show (EN / HE). */
const GRAMMAR = /grammar|tense|pronoun|reflexive|\bmodal|imperative|conjugat|adjective|agreement|\bverbs?\b|\bnoun\b|may =|may \+|frequency word|דקדוק|זמן הווה|כינוי|מודאלי|ציווי|נטייה|הטיה|פועל|שם עצם|שם תואר/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות/i;
const DOSE_FORM: Record<CoverageLang, RegExp> = { en: /twice|after meals/i, es: /dos veces|después de las comidas/i, fr: /deux fois|après les repas/i };

/* ── what each step shows ─────────────────────────────────────────────────────────────────────── */

const boardText = (s: BootcampStep): string[] => {
  const t = s.kind === 'prime' ? s.intro : s.kind === 'receipt' ? s.text : 'label' in s ? s.label : undefined;
  return t ? [t.he ?? '', t.en ?? ''] : [];
};
/** Every 💊 PHARMACY CARD the learner sees, in order: [step, what-you-said rows, what-the-pharmacist-said rows] (EN). */
const boards = (d: BootcampDayContent): [number, string[], string[]][] => d.steps.flatMap((s, i) => {
  const t = boardText(s)[1] ?? '';
  if (!t.startsWith(`${CARD_TITLE[1]} ¦ `)) return [];
  const plan = splitTimeBoard(t)!.plan!;
  return [[i, plan[0]!.rows.map((r) => r.text), plan[1]!.rows.map((r) => r.text)]];
});
const firstShown = (d: BootcampDayContent, row: string): number => boards(d).find(([, a, b]) => a.includes(row) || b.includes(row))?.[0] ?? -1;
function speakable(d: BootcampDayContent): string[] {
  const out = Object.values(d.dialogues).flatMap((dl) => dl.nodes.flatMap((n) => [n.en, ...(n.choices ?? []).map((c) => c.en)]));
  for (const s of d.steps) {
    if (s.kind === 'quickReply') for (const r of s.rounds) out.push(r.npc?.en ?? text(d, r.promptItemId), ...r.options.map((o) => said(d, o)));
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
    if (s.kind === 'quickReply') for (const r of s.rounds) out.push(r.note?.he ?? '', r.note?.en ?? '', r.situation?.he ?? '', r.situation?.en ?? '');
  }
  return out.join(' | ');
}
/** How a chunk is really accounted for, computed — never taken from the table it is compared with. */
const classify = (lang: CoverageLang, id: string): M26Class | 'UNACCOUNTED' => {
  const c = M26_CONCEPTS.find((x) => x.id === id)!;
  const chunk = c.chunk[lang];
  if (M26_CONTEXT_ONLY.includes(id)) return 'context';
  if (prior(lang).knowsChunk(chunk)) return 'prior'; // as a chunk
  const row = coverageOf(day(lang), lang, M26_CONCEPTS).find((r) => r.id === id)!;
  if (row.covered) return c.role === 'say' ? 'taught' : 'comprehension';
  if (senseWords(chunk, lang).every((w) => prior(lang).words.has(w))) return 'prior'; // word by word, each in its own sense
  return 'UNACCOUNTED';
};

/* ── 1–8: the dialogue is locked, and Mission 26 is in its place ─────────────────────────────── */

describe('the dialogue is locked, and Mission 26 is in its place (1–8, 71–72, 77)', () => {
  const N = { en: 1, es: 2, fr: 3 } as const;
  for (const lang of LANGS) {
    it(`${N[lang]}. ${lang}: the brief's canonical dialogue, word for word — EXACT (after the one approved instruction normalisation only)`, () => {
      expect(script(lang)).toEqual(LOCKED[lang]);
    });
  }
  it('4. the Hebrew support is the brief\'s, line by line (normalised the same way) — in every language', () => {
    for (const lang of LANGS) expect(cinematicTranscript(day(lang).dialogues['pharmacy']!).map((l) => l.he), lang).toEqual(HEBREW);
  });
  it('5. no label / leaflet / notice / prospecto anywhere — the four support versions now say the SAME thing: follow the instructions', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const t of [...speakable(d), ...cinematicTranscript(d.dialogues['pharmacy']!).flatMap((l) => [l.he, l.tr?.en ?? '', l.tr?.he ?? ''])]) expect(t, lang).not.toMatch(OBJECT);
      expect(appCopy(d), lang).not.toMatch(OBJECT);
      expect(script(lang)[6], lang).toMatch(/instructions|instrucciones/);
    }
    expect([N_INSTRUCTIONS[0], N_INSTRUCTIONS[1], N_INSTRUCTIONS[2], N_INSTRUCTIONS[3]]).toEqual([
      'Twice a day, after meals. Please follow the instructions.', 'Deux fois par jour, après les repas. Suivez bien les instructions.', 'Dos veces al día, después de las comidas. Siga las instrucciones.', 'פעמיים ביום, אחרי הארוחות. תפעל לפי ההוראות.',
    ]);
  });
  it('6. Mission 26 is "Pharmacy & Health", twenty-sixth on the journey (registry key 25), between Lost / Stolen / Police and Emergency', () => {
    expect(BOOTCAMP_PLAN[25]!.id).toBe('pharmacy-health');
    expect(BOOTCAMP_PLAN[25]!.day).toBe(25);
    expect(missionNumber(25)).toBe(26);
    expect([BOOTCAMP_PLAN[24]!.id, BOOTCAMP_PLAN[26]!.id]).toEqual(['lost-stolen-police', 'emergency']);
  });
  it('7. a normal mission, not a checkpoint: numbered, teaching, one conversation — no adaptive checkpoint step', () => {
    expect(BOOTCAMP_PLAN[25]!.checkpoint).toBeUndefined();
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.title.en).toBe('Pharmacy & Health');
      expect((d.steps[0] as Extract<BootcampStep, { kind: 'talk' }>).title.en).toBe('Mission 26: Pharmacy & Health');
      expect(d.steps.some((s) => s.kind === 'checkpoint' || s.kind === 'cityCheckpoint'), lang).toBe(false);
      expect(Object.keys(d.dialogues), lang).toEqual(['pharmacy']);
    }
  });
  it('8. the learner turns are the canonical ones, and every turn is a real decision: one wrong line of this visit, asked again slowly, then the same choice — no help tool', () => {
    for (const lang of LANGS) {
      const nodes = day(lang).dialogues['pharmacy']!.nodes;
      for (const n of nodes.filter((x) => x.who === 'you')) {
        expect(n.choices!.filter((c) => c.correct), `${lang} ${n.id}`).toHaveLength(1);
        const wrong = n.choices!.filter((c) => !c.correct);
        expect(wrong, `${lang} ${n.id}`).toHaveLength(1);
        const again = nodes.find((x) => x.id === wrong[0]!.next)!;
        expect([again.who, again.slow, again.next], `${lang} ${n.id}`).toEqual(['npc', true, n.id]);
      }
      expect(JSON.stringify(nodes).match(/recovery\.(?!thank-you)[a-z-]+/g) ?? [], lang).toEqual([]);
    }
  });
  it('71. Missions 01–25 are byte-for-byte unchanged by this pass (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 25)).toEqual({ en: '442b6e57', es: 'cc7410e8', fr: '784e14a6' });
  });
  it('72. Mission 30 is byte-for-byte unchanged by this pass (Missions 27–30 have their own passes since: mission27.test.ts … mission30.test.ts — re-pinned after Mission 30\'s) — none of Missions 27–30 uses a Mission 26 sentence', () => {
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 29 left out: its own pass since (mission29.test.ts). // Mission 28 left out: its own pass since (mission28.test.ts). // Mission 27 left out: its own pass since (mission27.test.ts). // Mission 30 re-pinned after its own pass (mission30.test.ts).
    for (const lang of LANGS) for (let n = 27; n <= 30; n++) expect(JSON.stringify(day(lang, n)), `${lang} M${n}`).not.toMatch(/phrase\.pharm\.|reply\.pharm\./);
  });
  it('77. no language is simplified by changing the meaning: every Spanish and French line carries the English line as its gloss, and the same Hebrew', () => {
    for (const lang of ['es', 'fr'] as const) {
      const t = cinematicTranscript(day(lang).dialogues['pharmacy']!);
      expect(t.map((l) => l.tr?.en), lang).toEqual(LOCKED.en.map((l) => l.slice(5)));
      expect(t.map((l) => l.tr?.he), lang).toEqual(HEBREW);
    }
  });
});

/* ── PRIOR LEARNING — verified per language, not assumed ─────────────────────────────────────── */

describe('PRIOR LEARNING — verified per language, not assumed (learnedBefore(lang, 26))', () => {
  const known = (lang: CoverageLang, c: string): boolean => (c.includes('#') ? prior(lang).words.has(c) : plain(c).trim().includes(' ') ? prior(lang).knowsChunk(c) : prior(lang).words.has(plain(c).trim()));
  /** The brief's audit list — a chunk per language, and what it really is before Mission 26. */
  const AUDIT: Record<CoverageLang, Record<string, string>> = {
    en: { "what's the matter": "what's the matter", headache: 'headache', 'I have': 'I have', allergic: 'allergic', "I'm allergic to": "I'm allergic to", penicillin: 'penicillin', 'give you': 'give you', anything: 'anything', allergies: 'allergies', 'may help': 'may help', help: 'help', 'how often': 'how often', take: 'take#general', 'take medicine': 'take#medicine', twice: 'twice', 'twice a day': 'twice a day', day: 'day', after: 'after', meals: 'meals', instructions: 'instructions', 'thank you': 'thank you', 'anything else': 'anything else', need: 'need', something: 'something', cold: 'cold#illness', 'have something for': 'have something for', 'feel better': 'feel better' },
    es: { "what's the matter": 'qué le pasa', headache: 'me duele la cabeza', 'I have': 'tengo', allergic: 'alérgico', "I'm allergic to": 'soy alérgico a', penicillin: 'penicilina', 'give you': 'darle', anything: 'algo', allergies: 'alergia', 'may help': 'puede ayudarle', help: 'ayudarle', 'how often': 'cada cuánto', take: 'tomar', 'take medicine': 'tomo', twice: 'dos veces', 'twice a day': 'dos veces al día', day: 'día', after: 'después de', meals: 'comidas', instructions: 'instrucciones', 'thank you': 'gracias', 'anything else': 'algo más', need: 'necesita', something: 'algo', cold: 'resfriado', 'have something for': 'tienen algo para', 'feel better': 'que se mejore' },
    fr: { "what's the matter": 'qu’est-ce qui ne va pas', headache: 'mal à la tête', 'I have': 'j’ai', allergic: 'allergique', "I'm allergic to": 'je suis allergique', penicillin: 'pénicilline', 'give you': 'vous donner', anything: 'quelque chose', allergies: 'allergies', 'may help': 'peut vous aider', help: 'aider', 'how often': 'tous les combien', take: 'prends#general', 'take medicine': 'prends#medicine', twice: 'deux fois', 'twice a day': 'deux fois par jour', day: 'jour', after: 'après', meals: 'repas', instructions: 'instructions', 'thank you': 'merci', 'anything else': 'autre chose', need: 'besoin', something: 'quelque chose', cold: 'rhume', 'have something for': 'vous avez quelque chose pour', 'feel better': 'bon rétablissement' },
  };
  /** What is VERIFIED PRIOR before Mission 26, per language — everything else is taught here, or context only. */
  const VERIFIED: Record<CoverageLang, string[]> = {
    en: ['I have', "I'm allergic to", 'after', 'allergic', 'allergies', 'anything', 'anything else', 'day', 'help', 'need', 'something', 'take', 'thank you', 'twice'],
    es: ['I have', "I'm allergic to", 'after', 'allergic', 'allergies', 'anything', 'anything else', 'day', 'help', 'need', 'something', 'take', 'thank you', 'twice'],
    fr: ['I have', "I'm allergic to", 'after', 'allergic', 'allergies', 'anything', 'anything else', 'help', 'need', 'something', 'take', 'thank you', 'twice'],
  };
  /** New, and context only by design — never on a card, never tested before the conversation. */
  const CONTEXT = ['may help', 'instructions', 'feel better'];
  for (const lang of LANGS) it(`${lang}: every audited item classified — VERIFIED PRIOR, NEW (on a card, here) or CONTEXT ONLY (may help · instructions · feel better)`, () => {
    const verified = Object.entries(AUDIT[lang]).filter(([, c]) => known(lang, c)).map(([k]) => k).sort();
    expect(verified).toEqual([...VERIFIED[lang]].sort());
    for (const k of Object.keys(AUDIT[lang]).filter((x) => !verified.includes(x) && !CONTEXT.includes(x))) {
      const c = AUDIT[lang][k]!.split('#')[0]!;
      expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, c)), `${lang} ${k}`).toBe(true);
    }
    for (const k of CONTEXT.filter((x) => !verified.includes(x))) expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, AUDIT[lang][k]!)), `${lang} ${k}`).toBe(false);
  });
  it('10. ALLERGY PRIOR AUDIT — "I\'m allergic to ___" is verified prior in every language (Mission 15: "I\'m allergic to nuts."); "penicillin" is new in every language', () => {
    expect(prior('en').knowsChunk("I'm allergic to")).toBe(true);
    expect(prior('es').knowsChunk('Soy alérgico a')).toBe(true);
    expect(prior('fr').knowsChunk('Je suis allergique')).toBe(true);
    expect(prior('fr').words.has('à')).toBe(true); // "à la pénicilline": the frame, word by word
    for (const lang of LANGS) {
      const pen = { en: 'penicillin', es: 'penicilina', fr: 'pénicilline' }[lang];
      expect(prior(lang).words.has(pen), lang).toBe(false);
      // every word of the allergy line but the medicine is prior
      expect(senseWords(at(Y_ALLERGIC, lang), lang).filter((w) => !prior(lang).words.has(w)), lang).toEqual([pen]);
      expect(checkpointTransfer(at(Y_ALLERGIC, lang), prior(lang)).how, lang).toBe('unknown'); // the whole line is not transferable as is: penicillin is new
    }
  });
  it('11. the allergy pattern is NOT taught again: one card, the whole line, and its meaning names only what is new (penicillin) and points back to the restaurant — no "allergic to" card, no key-sentence drill', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const allergy = cardsOf(d).filter((w) => /allerg|alérg/i.test(w.text) && !/any allergies|des allergies|alguna alergia/i.test(w.text));
      expect(allergy.map((w) => w.text), lang).toEqual([at(Y_ALLERGIC, lang)]);
      expect(allergy[0]!.meaning.en, lang).toMatch(/penicillin = a medicine · the rest is the restaurant’s “I’m allergic to …”/);
      expect(stepsOf(d, 'tool'), lang).toHaveLength(0);
    }
  });
  it('12. penicillin support only because it is needed: without the card, the audit fails on "penicillin" — and on nothing else of the line', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const without: BootcampDayContent = { ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== 'pharm.line.allergic') } : s)) };
      const pen = { en: 'penicillin', es: 'penicilina', fr: 'pénicilline' }[lang];
      const misses = unpreparedWords(without, prior(lang).words, lang);
      expect(misses.length, lang).toBeGreaterThan(0);
      for (const m of misses) expect(m, lang).toContain(`“${pen}”`);
    }
  });
  it('14. TAKE = TAKE A MEDICINE — registered: "take your time" / "I\'ll take it" / "take the boat tour" (general) never satisfy "How often do I take it?" (medicine); FR "je le prends" (I\'ll buy it) ≠ "je le prends tous les combien"; ES "tomo" is a new form ("tomar" = to order food)', () => {
    expect(WORD_SENSES.en!.take!.map((s) => s.sense)).toEqual(['general', 'medicine']);
    expect(WORD_SENSES.fr!.prends!.map((s) => s.sense)).toEqual(['general', 'medicine']);
    expect(senseWords(at(Y_HOW_OFTEN, 'en'), 'en')).toContain('take#medicine');
    expect(senseWords(at(Y_HOW_OFTEN, 'fr'), 'fr')).toContain('prends#medicine');
    expect(senseOf('Je le prends.', 'prends', 'fr')).toBe('general');
    expect(senseOf("Great, I'll take it.", 'take', 'en')).toBe('general');
    expect(senseOf("You should take the boat tour. It's fifty euros.", 'take', 'en')).toBe('general');
    expect(prior('en').words.has('take#general')).toBe(true);
    expect(prior('en').words.has('take#medicine')).toBe(false);
    expect(prior('en').knowsChunk('take it')).toBe(false); // "take it" is ambiguous on its own: never satisfied by "I'll take it."
    expect(prior('en').knowsChunk("I'll take it")).toBe(true);
    expect(prior('fr').words.has('prends#general')).toBe(true);
    expect(prior('fr').words.has('prends#medicine')).toBe(false);
    expect(prior('es').words.has('tomar')).toBe(true);
    expect(prior('es').words.has('tomo')).toBe(false);
    for (const lang of LANGS) {
      expect(cardsOf(day(lang)).find((w) => w.key === 'pharm.line.how-often')!.meaning.en, lang).toMatch(/how many times you take the medicine/);
      expect(after(lang).words.has({ en: 'take#medicine', es: 'tomo', fr: 'prends#medicine' }[lang]), lang).toBe(true);
    }
  });
  it('15. COLD = THE ILLNESS — registered; its card says so ("not the weather"); ES "resfriado" / FR "rhume" are new words — no frío / froid anywhere', () => {
    expect(WORD_SENSES.en!.cold!.map((s) => s.sense)).toEqual(['temperature', 'illness']);
    expect(senseWords(at(Y_COLD, 'en'), 'en')).toContain('cold#illness');
    expect(prior('en').words.has('cold#illness')).toBe(false);
    expect(prior('es').words.has('resfriado')).toBe(false);
    expect(prior('fr').words.has('rhume')).toBe(false);
    for (const lang of LANGS) {
      expect(cardsOf(day(lang)).find((w) => w.key === 'pharm.line.cold')!.meaning.en, lang).toMatch(/a cold = the illness, not the weather/);
      for (const t of speakable(day(lang))) expect(t, lang).not.toMatch(/\bfrío\b|\bfroid\b|weather|tiempo|météo/i);
    }
    expect(after('en').words.has('cold#illness')).toBe(true);
    expect(after('en').words.has('cold#temperature')).toBe(false);
  });
  it('16. the temperature sense can NEVER satisfy the illness: a learner who had been taught "It\'s cold today." (synthetic) still meets "cold" (illness) as new', () => {
    const seen = (lang: CoverageLang, n: number): BootcampDayContent => {
      const m = missionContent(lang, n);
      if (n !== 12) return m;
      const p = stepsOf(m, 'prime')[0]!;
      return { ...m, steps: m.steps.map((s) => (s === p ? { ...p, words: [...p.words, { ...p.words[0]!, key: 'synthetic.cold', text: "It's cold today." }] } : s)) };
    };
    const p = learnedBefore('en', 26, seen);
    expect(p.words.has('cold#temperature')).toBe(true);
    expect(p.words.has('cold#illness')).toBe(false);
    const d = day('en');
    const noCard: BootcampDayContent = { ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== 'pharm.line.cold') } : s)) };
    expect(unpreparedWords(noCard, p.words, 'en').join(' ')).toMatch(/“cold” \(illness\)/);
    const bare = learnedBefore('en', 26, seen, {}); // no sense model: the weather "cold" would look like the illness
    expect(unpreparedWords(noCard, bare.words, 'en', {}).join(' ')).not.toMatch(/“cold”/);
  });
  it('17. MATTER = WHAT IS WRONG — "What\'s the matter?" is taught whole (card meaning: what\'s wrong); any other "matter" stays unresolved, never prior', () => {
    expect(WORD_SENSES.en!.matter!.map((s) => s.sense)).toEqual(['whats-wrong']);
    expect(senseWords(at(N_MATTER, 'en'), 'en')).toContain('matter#whats-wrong');
    expect(senseOf("It doesn't matter.", 'matter', 'en')).toBe('?');
    expect(prior('en').words.has('matter#whats-wrong')).toBe(false);
    expect(after('en').words.has('matter#whats-wrong')).toBe(true);
    for (const lang of LANGS) expect(cardsOf(day(lang)).find((w) => w.key === 'pharm.line.matter')!.meaning.en, lang).toMatch(/what’s wrong with you/);
    // ES: "pasa" is prior only as "No pasa nada" (no problem) and "¡Hola! Pasa." (come in) — neither makes "¿Qué le pasa?" known
    expect(WORD_SENSES.es!.pasa!.map((s) => s.sense)).toEqual(['no-problem', 'come-in', 'whats-wrong']);
    expect(senseOf('No pasa nada.', 'pasa', 'es')).toBe('no-problem');
    expect(senseOf('¡Hola! Pasa.', 'pasa', 'es')).toBe('come-in');
    expect(senseWords(at(N_MATTER, 'es'), 'es')).toContain('pasa#whats-wrong');
    expect(prior('es').words.has('pasa#no-problem') && prior('es').words.has('pasa#come-in')).toBe(true);
    expect(prior('es').words.has('pasa#whats-wrong')).toBe(false);
    expect(prior('es').knowsChunk('¿Qué le pasa?')).toBe(false);
    // the matter sense is used by no other mission
    for (let n = 1; n <= 30; n++) if (n !== 26) expect(JSON.stringify(day('en', n)), `M${n}`).not.toMatch(/\bmatter\b/i);
  });
  it('52. senses registered minimally: EN take / cold / matter, FR prends and ES pasa — nothing else added by this pass (the entries after them are Mission 27\'s: mission27.test.ts); one small `unless` guard for the French chunk inside the longer one', () => {
    expect(Object.keys(WORD_SENSES.en!).slice(0, 6)).toEqual(['miss', 'free', 'report', 'take', 'cold', 'matter']);
    expect(Object.keys(WORD_SENSES.fr!).slice(0, 3)).toEqual(['cuisine', 'manquer', 'prends']);
    expect(Object.keys(WORD_SENSES.es!).slice(0, 2)).toEqual(['cuenta', 'pasa']); // ES "pasa": "No pasa nada" / "¡Hola! Pasa." ≠ "¿Qué le pasa?" (test 17)
    expect(WORD_SENSES.fr!.prends![0]!.unless).toEqual(['tous les combien']);
    for (const lang of LANGS) for (const forms of Object.values(WORD_SENSES[lang] ?? {})) for (const s of forms) if (s.unless) expect(lang).toBe('fr');
  });
  it('48. STRICT TEACH-BEFORE-TEST — every tested word (prompts, options, tiles\' audio — wrong options included) taught earlier here or verifiably prior, in every language; the one chunk tested before its card is "anything else you need", verified prior WORD BY WORD', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(unpreparedWords(d, prior(lang).words, lang), lang).toEqual([]);
      const chunks = unpreparedChunks(d, lang, M26_CONCEPTS.filter((c) => !prior(lang).knowsChunk(c.chunk[lang])));
      expect(chunks.map((x) => x.split(': ')[1]!.split(' in ')[0]), lang).toEqual(['anything-else']);
      for (const w of senseWords(at(N_ELSE, lang), lang)) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
    }
  });
  it('removing a card fails the audit — every tested line depends on the card that teaches it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const without = (key: string): BootcampDayContent => ({ ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== key) } : s)) });
      for (const key of ['pharm.line.matter', 'pharm.line.headache', 'pharm.line.allergies-q', 'pharm.line.allergic', 'pharm.line.how-often', 'pharm.line.dose', 'pharm.line.cold']) {
        expect(unpreparedWords(without(key), prior(lang).words, lang).length, `${lang} ${key}`).toBeGreaterThan(0);
      }
    }
  });
  it('49. optional content never creates false prior: the slow re-asks (a miss) teach nothing — learnedBefore(lang, 27) is the same without them', () => {
    for (const lang of LANGS) {
      const noMiss = (l: CoverageLang, n: number): BootcampDayContent => {
        const d = missionContent(l, n);
        if (n !== 26) return d;
        return { ...d, dialogues: Object.fromEntries(Object.entries(d.dialogues).map(([id, t]) => [id, { ...t, nodes: t.nodes.filter((x) => !x.slow).map((x) => ({ ...x, choices: x.choices?.filter((c) => c.correct) })) }])) };
      };
      const a = after(lang);
      const b = learnedBefore(lang, 27, noMiss);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
    }
  });
  it('50. the final (transfer) never creates prior: without it, learnedBefore(lang, 27) is the same — and none of its other-pharmacy lines is a learned chunk', () => {
    for (const lang of LANGS) {
      const noFinal = (l: CoverageLang, n: number): BootcampDayContent => { const d = missionContent(l, n); return n === 26 ? { ...d, steps: d.steps.slice(0, videoAt(d) + 1) } : d; };
      const a = after(lang);
      const b = learnedBefore(lang, 27, noFinal);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
      for (const line of [F_HERE, F_DOSE, F_HELP]) if (!prior(lang).knowsChunk(at(line, lang))) expect(a.knowsChunk(at(line, lang)), `${lang} ${at(line, lang)}`).toBe(false);
      expect(day(lang).steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
    }
  });
  it('51. CONTEXT-ONLY lines never become prior: "Feel better soon!", "This may help.", "Please follow the instructions." are not learned after Mission 26 — and what Mission 26 does add is exactly its own new words', () => {
    for (const lang of LANGS) {
      const a = after(lang);
      for (const id of M26_CONTEXT_ONLY) {
        const chunk = M26_CONCEPTS.find((c) => c.id === id)!.chunk[lang];
        expect(a.knowsChunk(chunk), `${lang} ${id}`).toBe(prior(lang).knowsChunk(chunk)); // nothing new learned
        expect(a.concepts.some((c) => c.mission === 26 && c.chunk === chunk), `${lang} ${id}`).toBe(false);
      }
      expect(a.knowsChunk(at(N_BETTER, lang)), lang).toBe(false);
      expect(checkpointTransfer(at(['Feel better soon!', 'Bon rétablissement !', '¡Que se mejore!', ''], lang), a).how, lang).toBe('unknown');
      expect([...a.words].filter((w) => !prior(lang).words.has(w)).sort(), lang).toEqual(({
        en: ['before', 'cold#illness', 'give', 'headache', 'matter#whats-wrong', 'meals', 'often', 'penicillin', 'take#medicine'],
        es: ['antes', 'cabeza', 'comidas', 'darle', 'duele', 'pasa#whats-wrong', 'penicilina', 'resfriado', 'tomo'],
        fr: ['avant', 'donner', 'jour', 'mal', 'pénicilline', 'prends#medicine', 'qui', 'repas', 'rhume', 'tous', 'tête', 'vois'],
      } as const)[lang].slice().sort());
      for (const w of ({ en: ['may', 'instructions', 'feel', 'better', 'soon'], es: ['decírmelo', 'instrucciones', 'mejore'], fr: ['ceci', 'savoir', 'instructions', 'rétablissement'] } as const)[lang]) expect(a.words.has(w), `${lang} ${w}`).toBe(false);
    }
  });
});

/* ── production — four lines, said whole ─────────────────────────────────────────────────────── */

describe('production — four lines, said whole (8–9, 13, 22, 78)', () => {
  it('8. the core production stays minimal: four lines — I have a headache. · I\'m allergic to penicillin. · How often do I take it? · Do you have something for a cold?', () => {
    expect([...TOOLS]).toEqual(['phrase.pharm.headache', 'phrase.pharm.allergic-penicillin', 'phrase.pharm.how-often', 'phrase.pharm.something-for']);
    expect(M26_CONCEPTS.filter((c) => c.role === 'say').map((c) => c.id)).toEqual(['headache', 'allergic-penicillin', 'how-often', 'something-for-cold']);
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.items.filter((i) => strip(i.id).startsWith('phrase.pharm.')).map((i) => strip(i.id)).sort(), lang).toEqual([...TOOLS].sort());
      expect(TOOLS.map((id) => text(d, `${lang}.${id}`)), lang).toEqual(TOOLS.map((id) => at(SAID[id]!, lang)));
    }
  });
  it('9 · 13. each line is taught WHOLE on a card (with its meaning) before it is first retrieved — never word by word ("head", "ache", "often", "take"), never built', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const rounds = quickRounds(d);
      for (const id of TOOLS) {
        const first = rounds.find(([, r]) => accepted(r) === id)![0];
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeGreaterThan(0);
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeLessThan(first);
        expect(cardsOf(d).find((w) => w.key === CARD[id])!.text, `${lang} ${id}`).toBe(at(SAID[id]!, lang));
        expect(new Set(rounds.filter(([, r]) => accepted(r) === id).map(([i]) => phaseOf(d, i))), `${lang} ${id}`).toEqual(new Set(['teaching', 'no help', 'final']));
        for (const [, r] of rounds) for (const o of r.options.filter((x) => strip(x.itemId) === id)) expect(said(d, o), `${lang} ${id}`).toBe(at(SAID[id]!, lang));
      }
      expect(cardsOf(d).filter((w) => auditWords(w.text).length === 1), lang).toHaveLength(0); // no word cards
      for (const w of cardsOf(d)) expect(w.line, `${lang} ${w.key}`).toBe(true);
    }
  });
  it('22. the dosage is NEVER a production target: no learner sentence, option, conversation choice or card of the learner says it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const i of d.items.filter((x) => strip(x.id).startsWith('phrase.'))) expect(i.text, `${lang} ${i.id}`).not.toMatch(DOSE_FORM[lang]);
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(said(d, o), lang).not.toMatch(DOSE_FORM[lang]);
      for (const n of d.dialogues['pharmacy']!.nodes) for (const c of n.choices ?? []) expect(c.en, lang).not.toMatch(DOSE_FORM[lang]);
    }
  });
  it('78. the dialogue and the coverage tell production, comprehension and context apart: the learner\'s choices are the four lines and "Thank you!"; every other line is the pharmacist\'s', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const choices = new Set(d.dialogues['pharmacy']!.nodes.flatMap((n) => (n.choices ?? []).map((c) => strip(c.itemId))));
      expect([...choices].sort(), lang).toEqual([...TOOLS, THANK_YOU].sort());
      expect(d.items.map((i) => strip(i.id)).sort(), lang).toEqual([...TOOLS, THANK_YOU, 'reply.pharm.any-allergies', 'reply.pharm.anything-else', 'reply.pharm.instructions', 'reply.pharm.may-help', 'reply.pharm.whats-matter'].sort());
    }
    expect(Object.entries(M26_CLASS).filter(([, c]) => c === 'taught').map(([id]) => id)).toEqual(M26_CONCEPTS.filter((c) => c.role === 'say').map((c) => c.id));
    expect(Object.entries(M26_CLASS).filter(([, c]) => c === 'context').map(([id]) => id).sort()).toEqual([...M26_CONTEXT_ONLY].sort());
  });
  it('the swap-in symptoms, the separate dosage lines and "You should see a doctor." are archived (id and wording kept), none of them back in a mission', () => {
    for (const lang of LANGS) {
      const archived = RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'pharmacy-health').map((r) => strip(r.id));
      expect(archived, lang).toEqual(['phrase.pharm.stomach-ache', 'phrase.pharm.hurts-here', 'reply.pharm.take-twice', 'reply.pharm.after-meals', 'reply.pharm.see-doctor', 'reply.pharm.feel-better']);
      const live = new Set(BOOTCAMP_PLAN.flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items.map((i) => i.id)));
      for (const id of archived) expect(live.has(`${lang}.${id}`), `${lang} ${id}`).toBe(false);
    }
  });
});

/* ── comprehension — the safety question and the instruction ─────────────────────────────────── */

describe('comprehension — the safety check and the instructions (18–21, 23–28)', () => {
  it('18. "…any allergies?" is HIGH-VALUE comprehension: its card (a safety check), ONE meaning tap (⚠️ is anything dangerous for you ≠ 🤕 what is wrong), then the answer — covered', () => {
    expect(ALLERGY_TILES.map((t) => [t.id, t.emoji])).toEqual([['allergy', '⚠️'], ['problem', '🤕']]);
    for (const t of ALLERGY_TILES) expect(`${t.caption!.he} ${t.caption!.en}`).not.toMatch(GRAMMAR);
    for (const lang of LANGS) {
      const d = day(lang);
      const check = d.steps.findIndex(isAllergyCheck);
      expect((d.steps[check] as VM).rounds.map((r) => [r.audio.en, r.correct]), lang).toEqual([[at(N_ALLERGIES, lang), 'allergy']]);
      expect((d.steps[check] as VM).quiet, lang).toBe(true);
      expect(primeAt(d, 'pharm.line.allergies-q'), lang).toBeLessThan(check);
      expect(quickRounds(d).find(([, r]) => accepted(r) === ALLERGIC)![0], lang).toBeGreaterThan(check);
      expect(cardsOf(d).find((w) => w.key === 'pharm.line.allergies-q')!.meaning.en, lang).toMatch(/a safety check before any medicine/);
      expect(coverageOf(d, lang, M26_CONCEPTS).find((r) => r.id === 'any-allergies')!.covered, lang).toBe(true);
    }
  });
  it('19–21. 👀 YOUR INSTRUCTIONS — ONE dosage tap: "Twice a day, after meals." → 2× / 🍽️ → 💊; the wrong tiles change ONE thing each (1× · after meals; 2× · any time) — twice-a-day and after-meals both covered', () => {
    const shown = (t: { emoji?: string; label?: string }): string => `${t.emoji ?? ''} ${t.label ?? ''}`.replace(/[\u2066-\u2069]/g, '');
    expect(DOSE_TILES.map((t) => [t.id, shown(t)])).toEqual([['twice-after-meals', '2× 🍽️ → 💊'], ['once-after-meals', '1× 🍽️ → 💊'], ['twice-any-time', '2× 🕐']]);
    // every dosage mark is isolated left-to-right, one per field: in the Hebrew interface "2×" never reads "×2", and the meal → pill order never flips
    for (const t of [...DOSE_TILES, ...FINAL_DOSE_TILES]) for (const mark of [t.emoji!, t.label!]) expect(mark, t.id).toMatch(/^\u2066[^\u2066\u2069\n]+\u2069$/u);
    expect(DOSE_TILES.length).toBeLessThanOrEqual(3);
    for (const lang of LANGS) {
      const d = day(lang);
      const checks = d.steps.filter(isDoseCheck);
      expect(checks.flatMap((s) => s.rounds.map((r) => [r.audio.en, r.correct])), lang).toEqual([[at(N_DOSE, lang), 'twice-after-meals']]);
      expect(primeAt(d, 'pharm.line.dose'), lang).toBeLessThan(d.steps.findIndex(isDoseCheck));
      const rows = coverageOf(d, lang, M26_CONCEPTS);
      expect(rows.find((r) => r.id === 'twice-a-day')!.covered, lang).toBe(true);
      expect(rows.find((r) => r.id === 'after-meals')!.covered, lang).toBe(true);
    }
    // 20. "twice" is verified prior (Mission 22: charged twice); FR "par jour" is new ("jour" — on the card)
    expect(prior('en').words.has('twice')).toBe(true);
    expect(prior('es').knowsChunk('dos veces')).toBe(true);
    expect(prior('fr').knowsChunk('deux fois')).toBe(true);
    expect(prior('fr').words.has('jour')).toBe(false);
    // 21. "after" is verified prior; the meals are new — on the card
    expect(prior('en').words.has('after')).toBe(true);
    expect(prior('es').knowsChunk('después de')).toBe(true);
    expect(prior('fr').words.has('après')).toBe(true);
    for (const [lang, meals] of [['en', 'meals'], ['es', 'comidas'], ['fr', 'repas']] as const) expect(prior(lang).words.has(meals), lang).toBe(false);
  });
  it('the wrong dosage tiles teach no vocabulary: no tile is spoken, every tile is the same treatment (a mark, a label and an app-language caption), no picture', () => {
    for (const t of [...DOSE_TILES, ...FINAL_DOSE_TILES]) { expect(t.emoji).toBeTruthy(); expect(t.label).toBeTruthy(); expect(t.caption).toBeTruthy(); expect(t.image).toBeUndefined(); }
    for (const t of [...DOSE_TILES, ...FINAL_DOSE_TILES]) expect(`${t.caption!.en} ${t.label}`).not.toMatch(/before|three|3×|morning|evening|night|hour|mg|pill|tablet/i);
  });
  it('23–24. "Please follow the instructions." is CONTEXT ONLY: no card, no tap, no round before the conversation — not covered, and no label / leaflet / notice / prospecto lesson', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const follow = M26_CONCEPTS.find((c) => c.id === 'follow-instructions')!.chunk[lang];
      for (const w of cardsOf(d)) expect(hasChunk(w.text, follow), lang).toBe(false);
      for (const s of stepsOf(d, 'visualMatch')) for (const r of s.rounds) expect(r.audio.en, lang).not.toMatch(/instructions|instrucciones/i);
      for (const [, r] of quickRounds(d)) expect(heardIn(d, r), lang).not.toMatch(/instructions|instrucciones/i);
      expect(coverageOf(d, lang, M26_CONCEPTS).find((r) => r.id === 'follow-instructions')!.covered, lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(OBJECT);
    }
  });
  it('25–26. "Good to know. This may help." is CONTEXT ONLY — no card, never tested before the conversation (the medicine is handed over as a SITUATION), no "may" lesson; heard once more as No Help\'s prompt, after the conversation', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const w of cardsOf(d)) expect(hasChunk(w.text, M26_CONCEPTS.find((c) => c.id === 'may-help')!.chunk[lang]), lang).toBe(false);
      const before = quickRounds(d, 0, dialogueAt(d)).map(([, r]) => heardIn(d, r));
      expect(before.some((h) => h.includes(at(N_MAY_HELP, lang))), lang).toBe(false);
      const ask = quickRounds(d, 0, dialogueAt(d)).find(([, r]) => accepted(r) === HOW_OFTEN)![1];
      expect(ask.situation?.en, lang).toMatch(/hands you a medicine/);
      expect(noHelp(d).rounds.map((r) => heardIn(d, r)), lang).toContain(at(N_MAY_HELP, lang));
      expect(appCopy(d), lang).not.toMatch(/\bmay\b|modal|מודאלי/i);
    }
  });
  it('27. "Thank you!" is context only: verified prior, said in the conversation — no card, no drill, never an option', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const ty = { en: 'Thank you!', es: '¡Gracias!', fr: 'Merci !' }[lang];
      expect(prior(lang).knowsChunk(ty), lang).toBe(true);
      for (const w of cardsOf(d)) expect(w.text, lang).not.toBe(ty);
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(strip(o.itemId), lang).not.toBe(THANK_YOU);
      expect(script(lang)[7], lang).toBe(`YOU: ${ty}`);
    }
  });
  it('28. "Here you go. Feel better soon!" is context only: the closing line — no card, no drill, never tested, never learned', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const t of [...cardsOf(d).map((w) => w.text), ...quickRounds(d).map(([, r]) => heardIn(d, r)), ...stepsOf(d, 'visualMatch').flatMap((s) => s.rounds.map((r) => r.audio.en))]) expect(t, lang).not.toBe(at(N_BETTER, lang));
      expect(script(lang).at(-1), lang).toBe(`NPC: ${at(N_BETTER, lang)}`);
      expect(coverageOf(d, lang, M26_CONCEPTS).find((r) => r.id === 'feel-better')!.covered, lang).toBe(false);
    }
  });
});

/* ── 💊 PHARMACY CARD — the information gap ──────────────────────────────────────────────────── */

describe('💊 PHARMACY CARD — a fact appears only once it is said; the card only moves forward (29–38)', () => {
  it('the opening is two short lines — no symptom list, no explanation page, no fact of the visit', () => {
    for (const lang of LANGS) {
      const b = day(lang).steps[0] as Extract<BootcampStep, { kind: 'talk' }>;
      expect(b.body.map((x) => x.en).join('\n')).toBe('💊 You’re at a pharmacy.\n🤕 Tell them what’s wrong.');
      expect(JSON.stringify([b.body, b.cta]), lang).not.toMatch(/headache|penicillin|twice|meals|cold|allerg|grammar|כאב ראש|פניצילין|פעמיים|ארוחות|צינון|אלרג|דקדוק/i);
    }
  });
  it('29. the card starts with every row unknown — five "?"', () => {
    const html = renderToStaticMarkup(createElement(HotelStaySummary, { text: `${CARD_TITLE[1]} ¦ ${pharmacyCard(PHARMACY_STAGES.start)[1]} ¦ Go` }));
    expect(html.match(/data-known="false"/g)).toHaveLength(5);
    expect(html).not.toMatch(/data-known="true"/);
    for (const lang of LANGS) expect(boards(day(lang))[0]!.slice(1), lang).toEqual([['🤕 Problem → ?', '⚠️ Allergy → ?', '🤧 Also need → ?'], ['💊 How often → ?', '🍽️ When → ?']]);
    expect(splitTimeBoard(`${CARD_TITLE[1]} ¦ ${pharmacyCard(PHARMACY_STAGES.start)[1]} ¦ Go`)!.plan!.map((c) => c.day)).toEqual(['🙋 What you said', '🧑‍⚕️ What the pharmacist said']);
    expect(pharmacyCard(PHARMACY_STAGES.start)[0]).toMatch(/^🙋 מה אמרת: .* ‖ 🧑‍⚕️ מה הרוקח אמר: /);
  });
  it('30–33. each row turns only AFTER its line, on the very next card: 🤕 headache after the learner says it · ⚠️ penicillin after the learner says it · 💊 2× a day / 🍽️ after meals after the PHARMACIST says it · 🤧 cold after the learner asks', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const answeredAt = (id: string): number => quickRounds(d).find(([, r]) => accepted(r) === id)![0];
      const dose = d.steps.findIndex(isDoseCheck);
      for (const [row, after] of [['🤕 Problem → headache', answeredAt(HEADACHE)], ['⚠️ Allergy → penicillin', answeredAt(ALLERGIC)], ['💊 How often → 2× a day', dose], ['🍽️ When → after meals', dose], ['🤧 Also need → something for a cold', answeredAt(COLD)]] as const) {
        expect(firstShown(d, row), `${lang} ${row}`).toBeGreaterThan(after);
        expect(firstShown(d, row), `${lang} ${row}`).toBe(boards(d).find(([k]) => k > after)![0]);
      }
      // 32. the pharmacist's dosage: only after the line is HEARD (the tap plays it) — never on a card before it, never from the learner
      expect(firstShown(d, '💊 How often → 2× a day'), lang).toBeGreaterThan(primeAt(d, 'pharm.line.dose'));
    }
  });
  it('34. the card never regresses: each row only moves forward, card after card — and it ends ✅ PHARMACY READY, every row known', () => {
    for (const lang of LANGS) {
      const seq = boards(day(lang)).map(([, a, b]) => [...a, ...b].map((r) => (r.includes('?') ? 0 : 1)));
      for (let k = 1; k < seq.length; k++) seq[k]!.forEach((v, j) => expect(v, `${lang} card ${k} row ${j}`).toBeGreaterThanOrEqual(seq[k - 1]![j]!));
      const [, you, them] = boards(day(lang)).at(-1)!;
      expect([...you, ...them].every((r) => !r.includes('?')), lang).toBe(true);
    }
    expect(PHARMACY_READY[1]).toBe('💊 PHARMACY CARD ¦ 🙋 What you said: 🤕 Problem → headache / ⚠️ Allergy → penicillin / 🤧 Also need → something for a cold ‖ 🧑‍⚕️ What the pharmacist said: 💊 How often → 2× a day / 🍽️ When → after meals ¦ ✅ PHARMACY READY — you said what’s wrong and your allergy, asked how often and understood the instructions, and asked for one more thing. At another pharmacy too.');
    expect(renderToStaticMarkup(createElement(HotelStaySummary, { text: PHARMACY_READY[1] })).match(/data-known="true"/g)).toHaveLength(5);
  });
  it('35. the card state is plain serialisable data (problem · allergy · frequency · mealTiming · additionalNeed), and the board is DRAWN from it — never written apart', () => {
    for (const s of Object.values(PHARMACY_STAGES) as PharmacyState[]) {
      const back = JSON.parse(JSON.stringify(s)) as PharmacyState;
      expect(back).toEqual(s);
      expect(Object.keys(back)).toEqual(['problem', 'allergy', 'frequency', 'mealTiming', 'additionalNeed']);
      expect(pharmacyCard(back)).toEqual(pharmacyCard(s));
      // a row is known exactly when its fact is set
      const [you, them] = splitTimeBoard(`${CARD_TITLE[1]} ¦ ${pharmacyCard(s)[1]} ¦ x`)!.plan!;
      expect([...you!.rows, ...them!.rows].map((r) => r.known)).toEqual([s.problem, s.allergy, s.additionalNeed, s.frequency, s.mealTiming].map((v) => v !== null));
    }
    expect(PHARMACY_STAGES.start).toEqual({ problem: null, allergy: null, frequency: null, mealTiming: null, additionalNeed: null });
    expect(PHARMACY_STAGES.ready).toEqual({ problem: 'headache', allergy: 'penicillin', frequency: 'twice-a-day', mealTiming: 'after-meals', additionalNeed: 'cold' });
    for (const lang of LANGS) {
      const known = Object.values(PHARMACY_STAGES).map((s) => pharmacyCard(s)[1]);
      for (const [i] of boards(day(lang))) expect(known.some((k) => boardText(day(lang).steps[i]!)[1]!.includes(k)), `${lang} step ${i}`).toBe(true);
      const d = day(lang);
      expect(JSON.parse(JSON.stringify(d))).toEqual(d);
    }
  });
  it('36. no future fact leaks: nowhere on screen — not a card, an intro, a label, a tile, a situation or the opening — before the line that introduces it (penicillin · twice / meals · cold)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const leak = (i: number): string => JSON.stringify([boardText(d.steps[i]!), d.steps[i]!.kind === 'talk' ? d.steps[i] : null, d.steps[i]!.kind === 'visualMatch' ? (d.steps[i] as VM).tiles : null, d.steps[i]!.kind === 'quickReply' ? (d.steps[i] as QR).rounds.map((r) => r.situation) : null]);
      for (let i = 0; i < primeAt(d, 'pharm.line.allergic'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/penicillin|פניצילין/i);
      for (let i = 0; i < primeAt(d, 'pharm.line.dose'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/twice|2×|1×|meals|ארוחות|פעמיים/i);
      for (let i = 0; i < primeAt(d, 'pharm.line.cold'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/a cold|צינון|weather/i);
    }
  });
  it('37–38. the dosage is deterministic UI — text on the card and on the tiles — never artwork: no slot, tile or prop carries a picture of it', () => {
    for (const s of [...Object.values(M26_SLOTS), ...Object.values(M26_PROPS)]) { expect(s.emoji).not.toMatch(/2×|1×|🕐|🍽️/u); }
    for (const s of [M26_SLOTS.headache, M26_SLOTS.allergy, M26_SLOTS.medicine, M26_SLOTS.cold, ...Object.values(M26_PROPS)]) expect(s.image).toBeUndefined(); // the slots are scenes, never the dosage
    for (const t of [...DOSE_TILES, ...FINAL_DOSE_TILES]) { expect(t.image).toBeUndefined(); expect(`${t.emoji} ${t.label}`).toMatch(/[12]×/); }
    expect(pharmacyCard(PHARMACY_STAGES.dosage)[1]).toContain('💊 How often → 2× a day / 🍽️ When → after meals');
    const manifest = readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION26_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
    expect(manifest).toMatch(/dosage is never artwork/i);
  });
});

/* ── NO HELP · the final ─────────────────────────────────────────────────────────────────────── */

describe('NO HELP — exactly four (39–41)', () => {
  it('39–41. straight after the conversation: one speed run of exactly FOUR — what\'s the matter · any allergies · this may help · anything else — the four production lines; no dosage, thank you or feel better; no board, no meaning', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const nh = noHelp(d);
      expect(d.steps.indexOf(nh), lang).toBe(dialogueAt(d) + 1);
      expect(nh.challenge, lang).toBe(true);
      expect(nh.label, lang).toBeUndefined();
      expect(nh.rounds, lang).toHaveLength(4);
      expect(nh.rounds.map((r) => heardIn(d, r)), lang).toEqual([at(N_MATTER, lang), at(N_ALLERGIES, lang), at(N_MAY_HELP, lang), at(N_ELSE, lang)]);
      expect(nh.rounds.map(accepted), lang).toEqual([...TOOLS]);
      for (const r of nh.rounds) { expect(r.note, lang).toBeUndefined(); for (const o of r.options) expect([...TOOLS], lang).toContain(strip(o.itemId)); }
      expect(JSON.stringify(nh.rounds.flatMap((r) => r.options.map((o) => said(d, o)))), lang).not.toMatch(/twice|meals|instructions|thank|feel better|dos veces|comidas|gracias|mejore|deux fois|repas|merci|rétablissement/i);
      expect(interactions({ ...d, steps: d.steps.slice(dialogueAt(d) + 1, videoAt(d)) }), lang).toBe(4);
    }
  });
});

describe('THE FINAL — ANOTHER PHARMACY: transfer, not memory (42–47)', () => {
  it('42–43. after the video: FIVE interactions — the problem · the allergy · how often · the instruction (another order, another picture) · one more thing — with another pharmacist\'s words', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(interactions({ ...d, steps: d.steps.slice(videoAt(d) + 1) }), lang).toBe(5);
      expect(finalSteps(d).map((s) => s.kind), lang).toEqual(['quickReply', 'visualMatch', 'quickReply']);
      expect(finalRounds(d).map(([, r]) => heardIn(d, r)), lang).toEqual([at(F_HELP, lang), at(F_ALLERGIES, lang), at(F_HERE, lang), at(F_ELSE, lang)]);
      expect(finalRounds(d).map(([, r]) => accepted(r)), lang).toEqual([HEADACHE, ALLERGIC, HOW_OFTEN, COLD]);
      const dose = d.steps.find(isFinalDose)!;
      expect(dose.rounds.map((r) => [r.audio.en, r.correct]), lang).toEqual([[at(F_DOSE, lang), 'twice-after-meals']]);
      expect((d.steps[videoAt(d) + 1] as QR).label, lang).toEqual({ he: ANOTHER_PHARMACY[0], en: ANOTHER_PHARMACY[1] });
      // 43. transfer: no prompt of the final is a line of the conversation, and the instruction is reordered and redrawn
      const canonical = script(lang).map((l) => l.slice(5));
      for (const [, r] of finalRounds(d)) expect(canonical, lang).not.toContain(heardIn(d, r));
      expect(at(F_DOSE, lang), lang).not.toBe(at(N_DOSE, lang));
      expect(FINAL_DOSE_TILES.map((t) => [t.emoji, t.label])).not.toEqual(DOSE_TILES.map((t) => [t.emoji, t.label]));
    }
  });
  it('44–45. the final\'s changed details pass the prior audit — every word verified prior (learnedBefore(lang, 26)) or this mission\'s own; no new symptom, medicine, frequency or health word', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const taught = new Set(teachingEncounters(d).flatMap((e) => senseWords(e.text, lang)));
      for (const line of [F_HELP, F_ALLERGIES, F_HERE, F_DOSE, F_ELSE]) for (const w of senseWords(at(line, lang), lang)) expect(prior(lang).words.has(w) || taught.has(w), `${lang} “${w}” in “${at(line, lang)}”`).toBe(true);
      for (const line of [F_HELP, F_HERE, F_ELSE]) for (const w of senseWords(at(line, lang), lang)) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
      for (const t of speakable(d)) expect(t, lang).not.toMatch(/fever|stomach|throat|cough|pain|tablet|pill|aspirin|ibuprofen|paracetamol|once|three times|fiebre|estómago|garganta|tos\b|dolor|pastilla|fièvre|ventre|gorge|toux|douleur|comprimé|une fois|trois fois|una vez|tres veces/i);
    }
  });
  it('46. every wrong option anywhere is one of the four lines, taught (on a card) BEFORE it is offered — never an unknown word', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const [i, r] of quickRounds(d)) for (const o of r.options.filter((x) => !x.correct)) {
        expect([...TOOLS], `${lang} step ${i}`).toContain(strip(o.itemId));
        expect(primeAt(d, CARD[strip(o.itemId)]!), `${lang} step ${i} ${strip(o.itemId)}`).toBeLessThan(i);
      }
      expect(unpreparedWords(d, prior(lang).words, lang), lang).toEqual([]);
    }
  });
  it('47. wrong options are pragmatically fair: never the answer, never a line that would ALSO answer that moment ("Do you have something for a cold?" never wrong for "What\'s the matter?" / "How can I help you?")', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const FAIR: Record<string, string[]> = { [at(N_MATTER, lang)]: [COLD], [at(F_HELP, lang)]: [COLD], [at(F_HERE, lang)]: [ALLERGIC, COLD] };
      for (const [i, r] of quickRounds(d)) {
        const wrong = r.options.filter((o) => !o.correct).map((o) => strip(o.itemId));
        expect(wrong, `${lang} step ${i}`).not.toContain(accepted(r));
        expect(new Set(r.options.map((o) => said(d, o))).size, `${lang} step ${i}`).toBe(r.options.length);
        for (const fair of FAIR[heardIn(d, r)] ?? []) expect(wrong, `${lang} step ${i} “${heardIn(d, r)}”`).not.toContain(fair);
      }
      for (const n of d.dialogues['pharmacy']!.nodes.filter((x) => x.who === 'you')) {
        const ok = strip(n.choices!.find((c) => c.correct)!.itemId);
        const miss = strip(n.choices!.find((c) => !c.correct)!.itemId);
        if (ok === HEADACHE) expect(miss, lang).not.toBe(COLD);
      }
    }
  });
});

/* ── bloat guards ────────────────────────────────────────────────────────────────────────────── */

describe('bloat guards — one visit, not a health lesson (60–70)', () => {
  it('60. INTERACTION BUDGET: 15 meaningful interactions (target 15–16, hard ceiling 18): 6 teaching / comprehension · 4 no help · 5 final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(interactions(d), lang).toBe(15);
      expect(interactions(d), lang).toBeLessThanOrEqual(18);
      expect(interactions({ ...d, steps: d.steps.slice(0, dialogueAt(d)) }), lang).toBe(6);
      expect(stepsOf(d, 'prime').map((p) => p.words.length), lang).toEqual([4, 2, 1]);
      d.steps.forEach((s, i) => { if (s.kind === 'prime') expect(['quickReply', 'visualMatch'], `${lang} step ${i}`).toContain(d.steps[i + 1]!.kind); });
    }
  });
  it('61. a successful run costs at most 55 taps — 46 by this model (one tap per screen, two per answer, two per conversation turn); measured in Chrome: see the release report (≤ 50 preferred)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const turns = cinematicTranscript(d.dialogues['pharmacy']!).filter((l) => l.who === 'you').length;
      expect(turns, lang).toBe(5);
      const screens = d.steps.filter((s) => s.kind === 'talk' || s.kind === 'prime' || s.kind === 'receipt').length;
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBe(46);
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBeLessThanOrEqual(55);
      expect(stepsOf(d, 'receipt'), lang).toHaveLength(2); // the card complete before the conversation, and the result — no other passive card
    }
  });
  it('62. no grammar: no tense, pronoun, reflexive, modal, imperative, frequency or agreement rule — anywhere the learner reads', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(appCopy(d), lang).not.toMatch(GRAMMAR);
      expect(stepsOf(d, 'tool').length + stepsOf(d, 'replies').length + stepsOf(d, 'quiz').length + stepsOf(d, 'swipe').length + stepsOf(d, 'matchPairs').length + stepsOf(d, 'ambush').length + stepsOf(d, 'miniMap').length + stepsOf(d, 'swap').length, lang).toBe(0);
    }
  });
  it('63. no sentence builder', () => { for (const lang of LANGS) expect(stepsOf(day(lang), 'sentenceBuilder'), lang).toHaveLength(0); });
  it('64. no vocabulary deck: no symptom, medicine, body-part, allergy or dosage list — one problem, one medicine name, no word card', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).filter((w) => auditWords(w.text).length === 1), lang).toHaveLength(0);
      for (const t of speakable(d)) expect(t, lang).not.toMatch(/\b(stomach|throat|cough|fever|flu|nose|ibuprofen|paracetamol|aspirin|tablet|pill|estómago|garganta|gripe|nariz|pastilla|ventre|gorge|grippe|nez|comprimé)\b/i);
    }
  });
  it('65. no Flex Round: no transfer-only step, no "flex" copy — ANOTHER PHARMACY is the transfer', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(/flex|גמיש|🔁/i);
    }
  });
  it('66–69. no score, no XP, no streak, no mission-local timer', () => {
    for (const lang of LANGS) {
      const copy = appCopy(day(lang));
      expect(copy, lang).not.toMatch(SCOREBOARD);
      expect(copy, lang).not.toMatch(/\bXP\b/);
      expect(copy, lang).not.toMatch(/streak|רצף/i);
      expect(copy, lang).not.toMatch(/timer|seconds|countdown|טיימר|שניות/i);
      expect(JSON.stringify(day(lang)), lang).not.toMatch(/"(timer|timeLimit|seconds|countdown)"/);
    }
  });
  it('70. no invented medical advice: the only instruction is the pharmacist\'s own (twice a day, after meals) — no clock time, amount, duration, "morning and evening", or safety claim', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const all = [...speakable(d), appCopy(d)].join(' | ');
      expect(all, lang).not.toMatch(/\b\d{1,2}(:\d\d| ?(am|pm|h\b))|every \d+ hours|12 hours|cada \d+ horas|toutes les \d+ heures|\bmg\b|\bml\b|tablets?|pills?|days? in a row|for \d+ days|morning and evening|mañana y noche|matin et soir|בוקר וערב|safe for you|is safe|will work|definitely|guarantee|sans danger|es seguro|מובטח|בטוח לשימוש/i);
      for (const s of stepsOf(d, 'receipt')) expect(s.text.en, lang).not.toMatch(/safe|cure|heal|will (help|work)/i);
    }
  });
});

/* ── the conversation, audio ─────────────────────────────────────────────────────────────────── */

describe('the supported conversation — once (55), a miss is asked again slowly (56–57), audio never blocks (58–59)', () => {
  it('55. the canonical conversation runs ONCE, supported (not cold): translations on, every line glossed — after everything is taught', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(stepsOf(d, 'dialogue').map((s) => s.dialogueId), lang).toEqual(['pharmacy']);
      expect(d.dialogues['pharmacy']!.cold, lang).toBeUndefined();
      for (const l of cinematicTranscript(d.dialogues['pharmacy']!)) { expect(l.he, lang).toBeTruthy(); if (lang !== 'en') expect(l.tr?.en, lang).toBeTruthy(); }
      expect(dialogueAt(d), lang).toBeGreaterThan(primeAt(d, 'pharm.line.cold'));
    }
  });
  it('56. a first miss: the pharmacist repeats the SAME line, slowly — then the same choice comes back (once per turn)', () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['pharmacy']!;
      const slow = dl.nodes.filter((n) => n.slow);
      expect(slow.length, lang).toBe(5);
      for (const n of slow) {
        const turn = dl.nodes.find((x) => x.id === n.next)!;
        const asked = dl.nodes.find((x) => x.next === turn.id && !x.slow)!;
        expect(n.en, `${lang} ${n.id}`).toBe(asked.en);
      }
    }
  });
  it('57. no lecture on a miss: no coaching, no explanation beat, no answer dump — only the line again', () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['pharmacy']!;
      expect(dl.coaching, lang).toBeUndefined();
      for (const n of dl.nodes) { for (const c of n.choices ?? []) expect(c.coach, lang).toBeUndefined(); expect(n.cue, lang).toBeUndefined(); }
      expect(dl.nodes.filter((n) => n.who === 'npc').length, lang).toBe(6 + 5); // six lines + five slow re-asks, nothing else
    }
  });
  afterEach(() => vi.unstubAllGlobals());
  it('58. every answered line shows the choices AT ONCE, while its audio plays in parallel — nothing waits for the audio', async () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['pharmacy']!;
      const answered = dl.nodes.filter((n) => answersFollow(dl, n));
      expect(answered.length, lang).toBe(10); // five lines + five slow re-asks
      for (const n of answered) {
        const calls: string[] = [];
        let finish: (r: SpeakResult) => void = () => undefined;
        runNpcBeat(dl, n, { speak: () => { calls.push('speak'); return new Promise<SpeakResult>((r) => { finish = r; }); }, go: (next) => calls.push(`go:${next}`), end: () => calls.push('end'), later: (fn) => fn(), cancelled: () => false });
        expect(calls, `${lang} ${n.id}`).toEqual(['speak', `go:${n.next}`]);
        finish('ended'); await Promise.resolve();
      }
    }
  });
  it('59. answering mid-line stops the pharmacist\'s line: your answer replaces it — nothing overlaps', async () => {
    class U { text: string; lang = ''; rate = 1; voice: unknown = null; volume = 1; onend: (() => void) | null = null; onerror: ((e: { error: string }) => void) | null = null; constructor(t: string) { this.text = t; } }
    const synth = { speaking: false, current: null as U | null, getVoices: () => [{ name: 'Samantha', lang: 'en-US', localService: true, default: true }], addEventListener() {}, removeEventListener() {}, resume() {},
      cancel() { const u = this.current; this.speaking = false; this.current = null; u?.onerror?.({ error: 'canceled' }); }, speak(u: U) { this.current = u; this.speaking = true; } };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', U);
    vi.resetModules();
    const tts = await import('../../shared/audio/tts.js');
    const q = tts.speak(N_INSTRUCTIONS[0], 'en');
    void tts.speak('Thank you!', 'en');
    expect(await q).toBe('interrupted');
    expect(synth.current?.text).toBe('Thank you!');
    tts.cancelSpeech();
  });
});

/* ── coverage, parity ────────────────────────────────────────────────────────────────────────── */

describe('coverage and parity (53–54)', () => {
  it('every chunk is really in the locked conversation, and the chunks account for every word of it', () => {
    for (const lang of LANGS) {
      const lines = LOCKED[lang].map((l) => l.slice(5));
      for (const c of M26_CONCEPTS) expect(lines.some((l) => hasChunk(l, c.chunk[lang])), `${lang} ${c.id}`).toBe(true);
      const known = new Set(M26_CONCEPTS.flatMap((c) => plain(c.chunk[lang]).trim().split(' ')));
      for (const l of lines) for (const w of plain(l).trim().split(' ')) expect(known.has(w), `${lang}: “${w}” in “${l}”`).toBe(true);
    }
  });
  for (const lang of LANGS) it(`53. ${lang}: coverage complete — every chunk is TAUGHT HERE, COMPREHENSION, VERIFIED PRIOR or CONTEXT ONLY, exactly as M26_CLASS says (computed, not assumed)`, () => {
    for (const c of M26_CONCEPTS) expect(classify(lang, c.id), `${lang} ${c.id}`).toBe(M26_CLASS[c.id]);
    expect(Object.keys(M26_CLASS).sort()).toEqual(M26_CONCEPTS.map((c) => c.id).sort());
    // context only = never tested before the conversation
    const tested = quickRounds(day(lang), 0, dialogueAt(day(lang))).flatMap(([, r]) => [heardIn(day(lang), r), ...r.options.map((o) => said(day(lang), o))]);
    for (const id of M26_CONTEXT_ONLY) expect(tested.some((t) => hasChunk(t, M26_CONCEPTS.find((c) => c.id === id)!.chunk[lang])), `${lang} ${id}`).toBe(false);
  });
  it('a card is a teaching encounter; a board, a tap, a situation or a quick reply never is', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const e of teachingEncounters(d)) expect(d.steps[e.step]!.kind, lang).toBe('prime');
    }
  });
  it('54. EN / ES / FR parity: the same journey, step for step, each in its own words', () => {
    const shape = (d: BootcampDayContent): unknown => d.steps.map((s) => {
      if (s.kind === 'quickReply') return [s.kind, s.challenge ?? false, s.label, s.rounds.map((r) => [strip(r.promptItemId), Boolean(r.npc), r.situation, r.note, r.options.map((o) => [strip(o.itemId), o.correct, Boolean(o.text)])])];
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
    }
  });
});

/* ── visuals, the companion, video, release ──────────────────────────────────────────────────── */

describe('visuals, the companion, video and the release (73–76)', () => {
  it('the arc: 🤕 WHAT\'S WRONG? → ⚠️ SAFETY CHECK → 💊 HOW DO I TAKE IT? → 👀 THE INSTRUCTIONS → 🤧 ONE MORE THING → the visit → ⚡ NO HELP → 💊 ANOTHER PHARMACY → ✅ PHARMACY READY', () => {
    const kinds = day('en').steps.map((s) => (s.kind === 'video' ? `video:${s.mode}` : s.kind === 'quickReply' && s.challenge ? 'quickReply:speed' : s.kind));
    expect(kinds).toEqual([
      'talk',
      'prime', 'quickReply', 'visualMatch', 'quickReply', // 🤕 what's the matter → ⚠️ what are they asking → the allergy
      'prime', 'quickReply', 'visualMatch', // 💊 how often → 👀 your instructions
      'prime', 'quickReply', 'receipt', // 🤧 one more thing → the card, complete
      'dialogue',
      'quickReply:speed',
      'video:again',
      'quickReply', 'visualMatch', 'quickReply', 'receipt', 'summary',
    ]);
    expect(stepsOf(day('en'), 'prime').map((p) => p.label?.en)).toEqual(['🤕 WHAT’S WRONG?', '💊 HOW DO I TAKE IT?', '🤧 ONE MORE THING']);
  });
  it('75–76. visual slots: READY context artwork and deterministic semantic cues; all assets resolve with language parity', () => {
    expect(Object.keys(M26_SLOTS)).toEqual(['pharmacy', 'headache', 'allergy', 'medicine', 'cold']);
    expect(Object.keys(M26_PROPS)).toEqual(['pharmacy-card']);
    const looks = new Set(cardsOf(day('en')).map((w) => w.image ?? w.emoji));
    for (const s of Object.values(M26_SLOTS)) {
      expect(s.emoji).toBeTruthy();
      expect(looks).toContain(s.image ?? s.emoji);
      if (s.image) expect(existsSync(fileURLToPath(new URL(`../../../public/${s.image}`, import.meta.url)))).toBe(true);
    }
    for (const lang of LANGS) {
      expect(cardsOf(day(lang)).filter((w) => w.image).map((w) => [strip(w.key), w.image])).toEqual([['pharm.line.matter', 'images/mission26/pharmacy.jpg']]);
    }
    const manifest = readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION26_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
    expect(manifest).toMatch(/READY/);
    for (const key of [...Object.keys(M26_SLOTS), ...Object.keys(M26_PROPS)]) expect(manifest, key).toContain(`\`${key}\``);
    const pics = (lang: CoverageLang) => cardsOf(day(lang)).map((w) => [w.key, w.image ?? w.emoji]);
    expect(pics('es')).toEqual(pics('en'));
    expect(pics('fr')).toEqual(pics('en'));
  });
  it('the companion introduces the taps as comprehension — what they are asking you — never the learner\'s answer', () => {
    const d = day('en');
    expect(coachFor(d.steps, d.steps.findIndex((s) => s.kind === 'visualMatch'), BOOTCAMP_PLAN[25]!.id)!.line.en).toBe('Listen — and tap what they are asking you.');
  });
  it('video: the standard resolver ({lang}_26.mp4) decides — a release without the file has NO Mission 26 video UI (the step is skipped); replay keeps progress', () => {
    const none: VideoManifest = { en: [], es: [], fr: [] } as unknown as VideoManifest;
    for (const lang of LANGS) {
      const d = day(lang);
      expect(missionVideo(lang, 25, none), lang).toBeUndefined();
      expect(JSON.stringify(d), lang).not.toMatch(/\.mp4/);
      expect(d.steps.filter((s) => s.kind === 'video').map((s) => (s as { mode: string }).mode)).toEqual(['again']);
      const phases = missionPhases(d);
      for (let i = phases.practiceStart; i < d.steps.length; i++) {
        const kind = d.steps[i]!.kind;
        expect(practiceReplay({ hasVideo: false, hasConversation: true, stepKind: kind, index: i })).toBe(i === 0 ? 'listen' : null);
      }
    }
  });
  it('73. the unrelated {lang}_26.mp4 files are NOT in the repository (untracked, never committed by this pass)', () => {
    const root = fileURLToPath(new URL('../../../../../', import.meta.url));
    if (!existsSync(`${root}.git`)) return; // an exported tree: nothing to check
    const tracked = execFileSync('git', ['ls-files', 'apps/web/public/videos'], { cwd: root, encoding: 'utf8' });
    expect(tracked).not.toMatch(/_26\.mp4/);
  });
});
