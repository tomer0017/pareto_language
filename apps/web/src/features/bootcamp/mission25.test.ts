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
import { M25_CHIP_ONLY, M25_CONCEPTS, M25_CONTEXT_ONLY } from './mission25Coverage.js';
import { missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import {
  ANOTHER_CASE, CASE_STAGES, CASE_STARTED, F_BEACH, F_HAPPEN, F_LOSE, F_OKAY, F_REPORT, F_STATION, GO_POLICE, LOST_TILES, M25_PROPS, M25_SLOTS, N_HAPPEN, N_HELP, N_LOSE, N_LUCK,
  N_NEAR, N_OKAY, N_PASSPORT, N_POLICE, N_REPORT, N_START, RECOMMENDATION, REPORT_TILES, SAID, TOOLS, TOOL_SAID, Y_BUS, Y_PASSPORT, caseFile, caseState, type CaseState,
} from './practiceLost.js';
import { quickReplyPrompt, validatePracticeStep } from './practiceEngines.js';
import { WORD_SENSES, auditWords, learnedBefore, missionContent, senseWords, teachingEncounters, unpreparedChunks, unpreparedWords } from './priorLearning.js';
import { checkpointTransfer } from './checkpointAudit.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { RETIRED_SENTENCES } from './retired.js';
import type { L4 } from './author.js';
import type { SpeakResult } from '../../shared/audio/tts.js';
import type { BootcampDayContent, BootcampItem, BootcampStep } from './types.js';

/**
 * Mission 25 — Lost / Stolen / Police: ONE SHORT SURVIVAL STORY. The phone is gone → lost or stolen? → find the police →
 * tell them, say where and when, open a report. Five production tools said whole, the other people's lines as
 * comprehension, 📁 CASE FILE revealing each fact only once it is said, "should" carried by ONE 💡 Recommendation chip
 * (never taught, never tested, never prior), and a final of ANOTHER CASE (verified-prior details). No grammar, no
 * builder, no Flex, no deck. Numbered tests follow the brief's list (1–68).
 */
const LANGS = ['en', 'es', 'fr'] as const;
const IX = { en: 0, fr: 1, es: 2 } as const;
const day = (lang: CoverageLang, n = 25): BootcampDayContent => missionContent(lang, n);
const strip = (id: string | undefined): string => (id ?? '').replace(/^[a-z]{2}\./, '');
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const stepsOf = <K extends BootcampStep['kind']>(d: BootcampDayContent, kind: K): Extract<BootcampStep, { kind: K }>[] => d.steps.filter((s): s is Extract<BootcampStep, { kind: K }> => s.kind === kind);
const text = (d: BootcampDayContent, id: string | undefined): string => d.items.find((i) => i.id === id)?.text ?? '';
const SCENES = ['asking-for-help', 'police-station'] as const;
const script = (lang: CoverageLang, sc: (typeof SCENES)[number]): string[] => cinematicTranscript(day(lang).dialogues[sc]!).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`);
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
const lastDialogueAt = (d: BootcampDayContent): number => d.steps.map((s) => s.kind).lastIndexOf('dialogue');
const at = (x: L4, lang: CoverageLang): string => x[IX[lang]];
const tilesAre = (tiles: { id: string }[]) => (s: BootcampStep): s is VM => s.kind === 'visualMatch' && s.tiles.length === tiles.length && s.tiles.every((t, i) => t.id === tiles[i]!.id);
const isLostCheck = tilesAre(LOST_TILES);
const isReportCheck = tilesAre(REPORT_TILES);
const interactions = (d: BootcampDayContent): number => d.steps.reduce((k, s) => k + (s.kind === 'quickReply' || s.kind === 'miniMap' || s.kind === 'visualMatch' || s.kind === 'sentenceBuilder' || s.kind === 'swap' ? s.rounds.length
  : s.kind === 'replies' ? s.replyIds.length : s.kind === 'matchPairs' ? s.pairs.length : s.kind === 'quiz' ? 1 : 0), 0);
const quickRounds = (d: BootcampDayContent, from = 0, to = d.steps.length) => d.steps.slice(from, to).flatMap((s, i) => (s.kind === 'quickReply' ? s.rounds.map((r) => [from + i, r] as const) : []));
const phaseOf = (d: BootcampDayContent, i: number): 'teaching' | 'no help' | 'final' => (i < dialogueAt(d) ? 'teaching' : i < videoAt(d) ? 'no help' : 'final');
const noHelp = (d: BootcampDayContent): QR => d.steps.slice(lastDialogueAt(d) + 1, videoAt(d)).find((s) => s.kind === 'quickReply') as QR;
const finalRun = (d: BootcampDayContent): QR => d.steps[videoAt(d) + 1] as QR;
const prior = (lang: CoverageLang) => learnedBefore(lang, 25);
const SHOULD: Record<CoverageLang, string> = { en: 'should', es: 'debería', fr: 'devriez' };
const saysShould = (lang: CoverageLang, t: string): boolean => new RegExp(`(^|[^\\p{L}])${SHOULD[lang]}([^\\p{L}]|$)`, 'iu').test(t);

/** The two conversations exactly as the brief froze them (pasted verbatim) — compared EXACTLY. */
const LOCKED: Record<CoverageLang, [string[], string[]]> = {
  en: [
    ['NPC: Are you okay?', "YOU: No. I can't find my phone.", 'NPC: Did you lose it?', "YOU: I don't know. I think it was stolen.", 'NPC: You should go to the police.', 'YOU: Where is the police station?', "NPC: It's near here, on the left.", 'YOU: Thank you!', 'NPC: Good luck!'],
    ['NPC: Hello. How can I help you?', 'YOU: My phone was stolen.', 'NPC: Where did it happen?', 'YOU: On the bus this morning.', 'NPC: Do you want to report it?', 'YOU: Yes, I want to report it.', 'NPC: Do you have your passport?', 'YOU: Yes, I have my passport.', "NPC: Okay. Let's start the report."],
  ],
  es: [
    ['NPC: ¿Está bien?', 'YOU: No. No encuentro mi teléfono.', 'NPC: ¿Lo ha perdido?', 'YOU: No lo sé. Creo que me lo han robado.', 'NPC: Debería ir a la policía.', 'YOU: ¿Dónde está la comisaría?', 'NPC: Está cerca de aquí, a la izquierda.', 'YOU: ¡Gracias!', 'NPC: ¡Buena suerte!'],
    ['NPC: Hola. ¿En qué puedo ayudarle?', 'YOU: Me han robado el teléfono.', 'NPC: ¿Dónde ha ocurrido?', 'YOU: En el autobús, esta mañana.', 'NPC: ¿Quiere denunciarlo?', 'YOU: Sí, quiero denunciarlo.', 'NPC: ¿Tiene su pasaporte?', 'YOU: Sí, tengo mi pasaporte.', 'NPC: De acuerdo. Empecemos con la denuncia.'],
  ],
  fr: [
    ['NPC: Ça va ?', 'YOU: Non. Je ne trouve pas mon téléphone.', 'NPC: Vous l’avez perdu ?', 'YOU: Je ne sais pas. Je pense qu’on me l’a volé.', 'NPC: Vous devriez aller à la police.', 'YOU: Où est le commissariat ?', 'NPC: C’est tout près, à gauche.', 'YOU: Merci !', 'NPC: Bonne chance !'],
    ['NPC: Bonjour. Comment puis-je vous aider ?', 'YOU: On m’a volé mon téléphone.', 'NPC: Ça s’est passé où ?', 'YOU: Dans le bus, ce matin.', 'NPC: Vous voulez faire une déclaration ?', 'YOU: Oui, je veux faire une déclaration.', 'NPC: Vous avez votre passeport ?', 'YOU: Oui, j’ai mon passeport.', 'NPC: D’accord. On commence la déclaration.'],
  ],
};
/** The brief's Hebrew support, line by line, scene by scene. */
const HEBREW = [
  ['הכל בסדר?', 'לא. אני לא מוצא את הטלפון שלי.', 'איבדת אותו?', 'אני לא יודע. אני חושב שגנבו לי אותו.', 'כדאי לך ללכת למשטרה.', 'איפה תחנת המשטרה?', 'זה קרוב, משמאל.', 'תודה!', 'בהצלחה!'],
  ['שלום. איך אפשר לעזור?', 'גנבו לי את הטלפון.', 'איפה זה קרה?', 'באוטובוס, הבוקר.', 'אתה רוצה לדווח על זה?', 'כן, אני רוצה לדווח על זה.', 'יש לך את הדרכון?', 'כן, יש לי את הדרכון.', 'בסדר. בוא נתחיל את הדיווח.'],
];
/** Canonical transcript ([who, text], exact) — the same value before this pass and after (computed on both trees). */
const TRANSCRIPT_PRINT = { en: 'ae3e29e7', es: 'b6f48b29', fr: 'f18e3725' };
const [CANT_FIND, WAS_STOLEN, WHERE_POLICE, PHONE_STOLEN, WANT_REPORT] = TOOLS;
const ON_THE_BUS = 'phrase.lost.on-the-bus';
const HAVE_PASSPORT = 'phrase.lost.have-passport';
const CARD: Record<string, string> = { [CANT_FIND]: 'lost.line.cant-find', [WAS_STOLEN]: 'lost.line.stolen', [WHERE_POLICE]: 'lost.line.where-police', [PHONE_STOLEN]: 'lost.line.phone-stolen', [WANT_REPORT]: 'lost.line.want-report' };
/** Grammar the mission must never show (EN / HE). */
const GRAMMAR = /grammar|tense|passive|past participle|participle|\bmodal|conditional|negative|negation|\bclause|\bnoun\b|\bverbs?\b|adjective|conjugat|was \+|should \+|should =|כדאי =|דקדוק|סביל|בינוני|זמן עבר|שלילה|פסוקית|שם עצם|פועל|פעלים|נטייה|הטיה|מודאלי/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות/i;

/* ── what each step shows ─────────────────────────────────────────────────────────────────────── */

const boardText = (s: BootcampStep): string[] => {
  const t = s.kind === 'prime' ? s.intro : s.kind === 'receipt' ? s.text : 'label' in s ? s.label : undefined;
  return t ? [t.he ?? '', t.en ?? ''] : [];
};
/** Every 📁 CASE FILE board the learner sees, in order: [step, what-happened rows, report rows] (EN). */
const boards = (d: BootcampDayContent): [number, string[], string[]][] => d.steps.flatMap((s, i) => {
  const t = boardText(s)[1] ?? '';
  if (!t.startsWith('📁 CASE FILE ¦ ')) return [];
  const plan = splitTimeBoard(t)!.plan!;
  return [[i, plan[0]!.rows.map((r) => r.text), plan[1]!.rows.map((r) => r.text)]];
});
const firstShown = (d: BootcampDayContent, row: string): number => boards(d).find(([, a, b]) => a.includes(row) || b.includes(row))?.[0] ?? -1;
function speakable(d: BootcampDayContent): string[] {
  const out = Object.values(d.dialogues).flatMap((dl) => dl.nodes.flatMap((n) => [n.en, ...(n.choices ?? []).map((c) => c.en)]));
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
    if (s.kind === 'quickReply') for (const r of s.rounds) out.push(r.note?.he ?? '', r.note?.en ?? '');
  }
  return out.join(' | ');
}
/** The chip rounds of a mission: [step, round] for every quick reply round that wears a note. */
const chips = (d: BootcampDayContent) => quickRounds(d).filter(([, r]) => r.note);

/* ── 1–8: the conversations are locked, and Mission 25 is in its place ───────────────────────── */

describe('the conversations are locked, and Mission 25 is in its place (1–8)', () => {
  const N = { en: [1, 2], es: [3, 4], fr: [5, 6] } as const;
  for (const lang of LANGS) for (const k of [0, 1] as const) {
    it(`${N[lang][k]}. ${lang}: the brief's canonical Scene ${k + 1}, word for word — EXACT (no normalisation)`, () => {
      expect(script(lang, SCENES[k])).toEqual(LOCKED[lang][k]);
    });
  }
  it('7. the Hebrew support is the brief\'s, line by line — and the canonical transcript is byte-identical to the pre-pass one', () => {
    for (const lang of LANGS) SCENES.forEach((sc, k) => expect(cinematicTranscript(day(lang).dialogues[sc]!).map((l) => l.he), `${lang} ${sc}`).toEqual(HEBREW[k]));
    expect(Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(SCENES.map((sc) => cinematicTranscript(day(l).dialogues[sc]!).map((x) => [x.who, x.en]))))]))).toEqual(TRANSCRIPT_PRINT);
  });
  it('8. Mission 25 is "Lost / Stolen / Police", twenty-fifth on the journey (registry key 37) — a normal mission, numbered', () => {
    expect(BOOTCAMP_PLAN[24]!.id).toBe('lost-stolen-police');
    expect(BOOTCAMP_PLAN[24]!.day).toBe(37);
    expect(missionNumber(37)).toBe(25);
    expect(BOOTCAMP_PLAN[24]!.checkpoint).toBeUndefined();
    expect([BOOTCAMP_PLAN[23]!.id, BOOTCAMP_PLAN[25]!.id]).toEqual(['city-day-checkpoint', 'pharmacy-health']);
    for (const lang of LANGS) {
      expect(day(lang).title.en).toBe('Lost / Stolen / Police');
      expect((day(lang).steps[0] as Extract<BootcampStep, { kind: 'talk' }>).title.en).toBe('Mission 25: Lost / Stolen / Police');
    }
  });
  it('the learner turns are the canonical ones, and every turn is a real decision: one wrong line of this story, asked again slowly, then the same choice', () => {
    for (const lang of LANGS) for (const sc of SCENES) {
      const nodes = day(lang).dialogues[sc]!.nodes;
      for (const n of nodes.filter((x) => x.who === 'you')) {
        // one right line — plus, on "Where did it happen?" only, the conversation-help tool (it is never a wrong answer)
        expect(n.choices!.filter((c) => c.correct && !strip(c.itemId).startsWith('phrase.recovery.what-mean')), `${lang} ${n.id}`).toHaveLength(1);
        const wrong = n.choices!.filter((c) => !c.correct);
        expect(wrong, `${lang} ${n.id}`).toHaveLength(1);
        const again = nodes.find((x) => x.id === wrong[0]!.next)!;
        expect([again.who, again.slow, again.next], `${lang} ${n.id}`).toEqual(['npc', true, n.id]);
      }
      expect(JSON.stringify(nodes).match(/recovery\.(?!thank-you)[a-z-]+/g) ?? [], lang).toEqual(sc === 'police-station' ? ['recovery.what-mean'] : []);
    }
  });
  it('64. Missions 01–24 are byte-for-byte unchanged by this pass (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 24)).toEqual({ en: 'c63f83c9', es: '25f63bf2', fr: '7bcebfdf' });
  });
  it('65. Mission 30 (Missions 26–29 have their own passes since: mission26.test.ts … mission29.test.ts) are byte-for-byte unchanged by this pass (the same value computed on the pre-pass tree) — none of them reuses a Mission 25 sentence', () => {
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 29 left out: its own pass since (mission29.test.ts). // Mission 28 left out: its own pass since (mission28.test.ts). // Mission 27 left out: its own pass since (mission27.test.ts). // Mission 26 left out: its own pass since (mission26.test.ts). // Mission 30 re-pinned after its own pass (mission30.test.ts).
    for (const lang of LANGS) for (let n = 26; n <= 30; n++) expect(JSON.stringify(day(lang, n)), `${lang} M${n}`).not.toMatch(/phrase\.lost\.|reply\.lost\./);
  });
  it('53. EN / ES / FR parity: the same journey, step for step, each in its own words', () => {
    const shape = (d: BootcampDayContent): unknown => d.steps.map((s) => {
      if (s.kind === 'quickReply') return [s.kind, s.challenge ?? false, s.label, s.rounds.map((r) => [strip(r.promptItemId), Boolean(r.npc), r.note, r.options.map((o) => [strip(o.itemId), o.correct, Boolean(o.text)])])];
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

/* ── PRIOR LEARNING — verified per language, not assumed ─────────────────────────────────────── */

describe('PRIOR LEARNING — verified per language, not assumed (learnedBefore(lang, 25))', () => {
  const known = (lang: CoverageLang, c: string): boolean => (c.includes('#') ? prior(lang).words.has(c) : plain(c).trim().includes(' ') ? prior(lang).knowsChunk(c) : prior(lang).words.has(plain(c).trim()));
  /** The brief's audit list — a chunk per language, and what it really is before Mission 25. */
  const AUDIT: Record<CoverageLang, Record<string, string>> = {
    en: { okay: 'okay', 'are you okay': 'are you okay', find: 'find', "I can't find": "I can't find", phone: 'phone', lose: 'lose', know: 'know', "I don't know": "I don't know", think: 'think', 'I think': 'I think', stolen: 'stolen', police: 'police', 'police station': 'police station', station: 'station', near: 'near', left: 'left', 'on the left': 'on the left', 'how can I help': 'how can I help you', happen: 'happen', 'where did it happen': 'where did it happen', bus: 'bus', 'this morning': 'this morning', report: 'report#tell-police', 'want to report': 'want to report', passport: 'passport', 'my passport': 'my passport', 'I have': 'I have', 'good luck': 'good luck', 'thank you': 'thank you', should: 'should' },
    es: { okay: 'bien', 'are you okay': 'está bien', find: 'encuentro', "I can't find": 'no encuentro', phone: 'teléfono', lose: 'perdido', know: 'sé', "I don't know": 'no lo sé', think: 'creo', 'I think': 'creo que', stolen: 'robado', police: 'policía', 'police station': 'comisaría', station: 'estación', near: 'cerca', left: 'izquierda', 'on the left': 'a la izquierda', 'how can I help': 'en qué puedo ayudarle', happen: 'ocurrido', 'where did it happen': 'dónde ha ocurrido', bus: 'autobús', 'this morning': 'esta mañana', report: 'denunciarlo', 'want to report': 'quiero denunciarlo', passport: 'pasaporte', 'my passport': 'mi pasaporte', 'I have': 'tengo', 'good luck': 'buena suerte', 'thank you': 'gracias', should: 'debería' },
    fr: { okay: 'ça va', 'are you okay': 'ça va', find: 'trouve', "I can't find": 'je ne trouve pas', phone: 'téléphone', lose: 'perdu', know: 'sais', "I don't know": 'je ne sais pas', think: 'pense', 'I think': 'je pense', stolen: 'volé', police: 'police', 'police station': 'commissariat', station: 'gare', near: 'près', left: 'gauche', 'on the left': 'à gauche', 'how can I help': 'comment puis-je vous aider', happen: 'passé', 'where did it happen': 'ça s’est passé où', bus: 'bus', 'this morning': 'ce matin', report: 'déclaration', 'want to report': 'je veux faire une déclaration', passport: 'passeport', 'my passport': 'mon passeport', 'I have': 'j’ai', 'good luck': 'bonne chance', 'thank you': 'merci', should: 'devriez' },
  };
  const VERIFIED: Record<CoverageLang, string[]> = {
    en: ['I don\'t know', 'I have', 'I think', 'are you okay', 'find', 'how can I help', 'know', 'left', 'my passport', 'near', 'okay', 'on the left', 'passport', 'station', 'thank you', 'think', 'this morning'],
    es: ['I don\'t know', 'I have', 'I think', 'are you okay', 'how can I help', 'know', 'left', 'my passport', 'near', 'okay', 'on the left', 'passport', 'station', 'thank you', 'think', 'this morning'],
    fr: ['I don\'t know', 'I have', 'I think', 'are you okay', 'how can I help', 'know', 'left', 'my passport', 'near', 'okay', 'on the left', 'passport', 'station', 'thank you', 'think', 'this morning'],
  };
  /** New, and context only by design — never taught on a card, never tested. */
  const CONTEXT: string[] = ['good luck', 'should'];
  for (const lang of LANGS) it(`${lang}: every audited item classified — VERIFIED GUARANTEED PRIOR, NEW (taught here, on a card) or CONTEXT ONLY (good luck; should — the chip)`, () => {
    const verified = Object.entries(AUDIT[lang]).filter(([, c]) => known(lang, c)).map(([k]) => k).sort();
    expect(verified).toEqual([...VERIFIED[lang]].sort());
    for (const k of Object.keys(AUDIT[lang]).filter((x) => !verified.includes(x) && !CONTEXT.includes(x))) {
      const c = AUDIT[lang][k]!.split('#')[0]!;
      expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, c)), `${lang} ${k}`).toBe(true);
    }
    for (const k of CONTEXT) expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, AUDIT[lang][k]!)), `${lang} ${k}`).toBe(false);
  });
  it('SAME FORM ≠ SAME MEANING — "station": Mission 05\'s train station does not make "the police station" known; it is taught WHOLE (one card), and without its card the audit fails', () => {
    expect(prior('en').words.has('station')).toBe(true);
    expect(prior('en').knowsChunk('police station')).toBe(false);
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).find((w) => w.key === 'lost.line.where-police')!.text, lang).toBe(at(SAID[WHERE_POLICE]!, lang));
      const without: BootcampDayContent = { ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== 'lost.line.where-police') } : s)) };
      expect(unpreparedChunks(without, lang, M25_CONCEPTS.filter((c) => c.id === 'where-police')).length, lang).toBeGreaterThan(0);
    }
  });
  it('SAME FORM ≠ SAME MEANING — EN "report": "to report it" (tell the police) ≠ "the report" (the file) — registered; only the first is taught; neither is prior', () => {
    expect(WORD_SENSES.en!.report!.map((s) => s.sense)).toEqual(['tell-police', 'the-file']);
    expect(senseWords(at(N_REPORT, 'en'), 'en')).toContain('report#tell-police');
    expect(senseWords(at(N_START, 'en'), 'en')).toContain('report#the-file');
    expect(prior('en').words.has('report#tell-police')).toBe(false);
    const after = learnedBefore('en', 26);
    expect(after.words.has('report#tell-police')).toBe(true);
    expect(after.words.has('report#the-file')).toBe(false); // "Let's start the report." is context only — the noun is not learned
    expect(after.words.has('report')).toBe(false); // never bare
    expect(checkpointTransfer("Let's start the report.", after).how).toBe('unknown');
  });
  it('SAME FORM ≠ SAME MEANING — "lost" ≠ "lose": the story teaches "Did you lose it?"; neither the past "lost" nor "wallet" (the retired variants) is used anywhere', () => {
    expect(prior('en').words.has('lose')).toBe(false);
    expect(learnedBefore('en', 26).words.has('lose')).toBe(true);
    for (const lang of LANGS) for (const t of speakable(day(lang))) expect(t, lang).not.toMatch(/\blost\b|wallet|portefeuille|cartera|perdu mon passeport|perdido mi pasaporte/i);
    for (const lang of LANGS) {
      const archived = RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'lost-stolen-police').map((r) => strip(r.id));
      expect(archived, lang).toEqual(['phrase.emerg.lost-passport', 'phrase.lost.cant-find-wallet']);
      const live = new Set(BOOTCAMP_PLAN.flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items.map((i) => i.id)));
      for (const id of archived) expect(live.has(`${lang}.${id}`), `${lang} ${id}`).toBe(false);
    }
  });
  it('36. "On the bus this morning." — "this morning" is VERIFIED PRIOR (Mission 12: "Nothing this morning."); "bus" is new in every language — one card, then one retrieval; not a core tool', () => {
    for (const lang of LANGS) {
      const morning = { en: 'this morning', es: 'esta mañana', fr: 'ce matin' }[lang];
      const bus = { en: 'bus', es: 'autobús', fr: 'bus' }[lang];
      expect(prior(lang).knowsChunk(morning), lang).toBe(true);
      expect(prior(lang).words.has(bus), lang).toBe(false);
      const d = day(lang);
      expect(cardsOf(d).filter((w) => w.text === at(Y_BUS, lang)), lang).toHaveLength(1);
      const rounds = quickRounds(d).filter(([, r]) => accepted(r) === ON_THE_BUS);
      expect(rounds.map(([i]) => phaseOf(d, i)), lang).toEqual(['teaching', 'final']); // the final: the same job, the other case's place and time
      expect(primeAt(d, 'lost.line.bus'), lang).toBeLessThan(rounds[0]![0]);
      expect([...TOOLS], lang).not.toContain(ON_THE_BUS);
    }
  });
  it('37. "Yes, I have my passport." — VERIFIED PRIOR in every language, word by word ("my passport" Mission 06, "I have" Mission 04) — and so is "Do you have your passport?"', () => {
    for (const lang of LANGS) {
      for (const line of [at(Y_PASSPORT, lang), at(N_PASSPORT, lang)]) for (const w of auditWords(line)) expect(prior(lang).words.has(w), `${lang} ${w} in ${line}`).toBe(true);
      for (const c of M25_CONCEPTS.filter((x) => ['do-you-have', 'your-passport', 'i-have', 'my-passport', 'yes'].includes(x.id))) expect(prior(lang).knowsChunk(c.chunk[lang]), `${lang} ${c.id}`).toBe(true);
      expect(checkpointTransfer(at(Y_PASSPORT, lang), prior(lang)).how, lang).not.toBe('unknown');
    }
  });
  it('39. no passport lesson: no card, no drill, no No Help or final round — "Yes, I have my passport." is a confidence moment in the conversation only', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const w of cardsOf(d)) expect(w.text, lang).not.toMatch(/passport|pasaporte|passeport/i);
      for (const [, r] of quickRounds(d)) { expect(heardIn(d, r), lang).not.toMatch(/passport|pasaporte|passeport/i); for (const o of r.options) expect(strip(o.itemId), lang).not.toBe(HAVE_PASSPORT); }
      expect(d.dialogues['police-station']!.nodes.some((n) => n.choices?.some((c) => c.correct && strip(c.itemId) === HAVE_PASSPORT)), lang).toBe(true);
      expect(appCopy(d), lang).not.toMatch(/passport (lesson|vocabulary)|שיעור דרכון/i);
    }
  });
  it('40–41. "Thank you!" and "Good luck!" are context only: in Scene 1 only — no card, no drill, no No Help target', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const ty = { en: 'Thank you!', es: '¡Gracias!', fr: 'Merci !' }[lang];
      for (const t of [...cardsOf(d).map((w) => w.text), ...quickRounds(d).flatMap(([, r]) => [heardIn(d, r), ...r.options.map((o) => said(d, o))])]) {
        expect(t, lang).not.toBe(ty);
        expect(t, lang).not.toBe(at(N_LUCK, lang));
      }
      expect(script(lang, 'asking-for-help').slice(-2), lang).toEqual([`YOU: ${ty}`, `NPC: ${at(N_LUCK, lang)}`]);
      expect(prior(lang).knowsChunk(ty), lang).toBe(true);
    }
  });
  it('49. optional content never creates false prior: the slow re-asks (a miss) teach nothing new — learnedBefore(lang, 26) is the same without them', () => {
    for (const lang of LANGS) {
      const noMiss = (l: CoverageLang, n: number): BootcampDayContent => {
        const d = missionContent(l, n);
        if (n !== 25) return d;
        return { ...d, dialogues: Object.fromEntries(Object.entries(d.dialogues).map(([id, t]) => [id, { ...t, nodes: t.nodes.filter((x) => !x.slow).map((x) => ({ ...x, choices: x.choices?.filter((c) => c.correct) })) }])) };
      };
      const a = learnedBefore(lang, 26);
      const b = learnedBefore(lang, 26, noMiss);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
      // The final is a test, never teaching: none of its other-case lines is a chunk anyone has learned.
      for (const line of [at(F_STATION, lang), at(F_LOSE, lang), at(F_BEACH, lang)]) expect(a.knowsChunk(line), `${lang} ${line}`).toBe(false);
    }
  });
  it('50. transferOnly content never creates prior: Mission 25 has none, and learnedBefore(lang, 26) is the same with every transfer check removed', () => {
    const noTransfer = (l: CoverageLang, n: number): BootcampDayContent => { const d = missionContent(l, n); return { ...d, steps: d.steps.filter((s) => !('transferOnly' in s && s.transferOnly)) }; };
    for (const lang of LANGS) {
      expect(day(lang).steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
      expect([...learnedBefore(lang, 26, noTransfer).words].sort(), lang).toEqual([...learnedBefore(lang, 26).words].sort());
    }
  });
  it('51. future content never creates prior: learnedBefore(lang, 25) reads Missions 01–24 only — a content function that refuses 25+ gives the same answer', () => {
    for (const lang of LANGS) {
      const guarded = (l: CoverageLang, n: number): BootcampDayContent => { if (n >= 25) throw new Error(`read Mission ${n}`); return missionContent(l, n); };
      expect(prior(lang).missions, lang).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
      expect([...learnedBefore(lang, 25, guarded).words].sort(), lang).toEqual([...prior(lang).words].sort());
    }
  });
  const unprepared = (d: BootcampDayContent, lang: CoverageLang): string[] => unpreparedChunks(d, lang, M25_CONCEPTS.filter((c) => !prior(lang).knowsChunk(c.chunk[lang]) && !M25_CHIP_ONLY.includes(c.id)));
  for (const lang of LANGS) {
    it(`48. STRICT TEACH-BEFORE-TEST — ${lang}: every tested word taught here or verifiably prior (wrong options included) — the ONE exception is "${SHOULD[lang]}", on the chip line`, () => {
      const d = day(lang);
      const chip = chips(d)[0]![0];
      expect(unpreparedWords(d, prior(lang).words, lang)).toEqual([`step ${chip + 1} quickReply: “${SHOULD[lang]}” in “${at(N_POLICE, lang)}”`]);
      expect(unprepared(d, lang)).toEqual([]);
    });
  }
  it('removing a card fails the audit — every tested line depends on the card that teaches it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const without = (key: string): BootcampDayContent => ({ ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => w.key !== key) } : s)) });
      for (const [key, id] of [['lost.line.cant-find', 'cant-find'], ['lost.line.lose', 'did-you-lose-it'], ['lost.line.stolen', 'was-stolen'], ['lost.line.go-police', 'go-to-police'], ['lost.line.where-police', 'where-police'],
        ['lost.line.phone-stolen', 'phone-stolen'], ['lost.line.where-happen', 'where-happen'], ['lost.line.bus', 'on-the-bus'], ['lost.line.report-q', 'report-q'], ['lost.line.want-report', 'want-report']] as const) {
        expect(`${unprepared(without(key), lang).join(' ')} ${unpreparedWords(without(key), prior(lang).words, lang).filter((w) => !w.includes(`“${SHOULD[lang]}”`)).join(' ')}`, `${lang} ${key}`).toMatch(new RegExp(`${id}|“`));
      }
    }
  });
});

/* ── production — five tools, said whole ─────────────────────────────────────────────────────── */

describe('production — five tools, taught whole, then retrieved (9, 31–35, 47)', () => {
  it('9. exactly five core production tools: I can\'t find my phone. · I think it was stolen. · Where is the police station? · My phone was stolen. · I want to report it.', () => {
    expect([...TOOLS]).toEqual(['phrase.lost.cant-find', 'phrase.lost.was-stolen', 'phrase.lost.where-police', 'phrase.lost.phone-stolen', 'phrase.lost.want-report']);
    expect(M25_CONCEPTS.filter((c) => c.role === 'say').map((c) => c.id)).toEqual(['cant-find', 'was-stolen', 'where-police', 'phone-stolen', 'want-report']);
    for (const lang of LANGS) {
      expect(TOOLS.map((id) => text(day(lang), `${lang}.${id}`)), lang).toEqual(TOOLS.map((id) => TOOL_SAID[id]![IX[lang]]));
      expect(text(day('en'), 'en.phrase.lost.cant-find')).toBe("I can't find my phone.");
      expect(text(day('en'), 'en.phrase.lost.was-stolen')).toBe('I think it was stolen.');
      expect(text(day('en'), 'en.phrase.lost.want-report')).toBe('I want to report it.');
    }
  });
  it('the important distinction: "I think it was stolen." (what probably happened) and "My phone was stolen." (the statement to the police) are TWO tools — each with its own card, its own moment and its own No Help round', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).find((w) => w.key === 'lost.line.stolen')!.meaning.en, lang).toMatch(/someone took it/);
      expect(cardsOf(d).find((w) => w.key === 'lost.line.phone-stolen')!.meaning.en, lang).toMatch(/what you tell the police/);
      const prompts = (id: string) => [...new Set(quickRounds(d).filter(([k, r]) => accepted(r) === id && phaseOf(d, k) !== 'final').map(([, r]) => heardIn(d, r)))];
      expect(prompts(WAS_STOLEN), lang).toEqual([at(N_LOSE, lang)]);
      expect(prompts(PHONE_STOLEN), lang).toEqual([at(N_HELP, lang)]);
      expect(noHelp(d).rounds.filter((r) => [WAS_STOLEN, PHONE_STOLEN].includes(accepted(r) as never)).map(accepted), lang).toEqual([WAS_STOLEN, PHONE_STOLEN]);
    }
  });
  it('31–35. each tool is taught WHOLE on a card (with its meaning) before it is first retrieved — and retrieved in teaching, No Help and the final ("My phone was stolen." in teaching and No Help)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const rounds = quickRounds(d);
      for (const id of TOOLS) {
        const first = rounds.find(([, r]) => accepted(r) === id)![0];
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeGreaterThan(0);
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeLessThan(first);
        const card = cardsOf(d).find((w) => w.key === CARD[id])!.text;
        expect(card, `${lang} ${id}`).toBe(SAID[id]![IX[lang]]);
        expect(hasChunk(card, TOOL_SAID[id]![IX[lang]]), `${lang} ${id}: the whole tool is on its card`).toBe(true);
        expect(new Set(rounds.filter(([, r]) => accepted(r) === id).map(([i]) => phaseOf(d, i))), `${lang} ${id}`).toEqual(new Set(id === PHONE_STOLEN ? ['teaching', 'no help'] : ['teaching', 'no help', 'final']));
        // retrieved as its reusable core, never with its opener
        for (const [, r] of rounds) for (const o of r.options.filter((x) => strip(x.itemId) === id)) expect(said(d, o), `${lang} ${id}`).toBe(TOOL_SAID[id]![IX[lang]]);
      }
    }
  });
  it('31. "police station" is taught as ONE location chunk: its card is the whole question, the police\'s building — never "station" + "police" as two words', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const w = cardsOf(d).find((x) => x.key === 'lost.line.where-police')!;
      expect(w.line, lang).toBe(true);
      expect(w.meaning.en, lang).toBe('Where is the police station? (👮 the police’s building)');
      expect(cardsOf(d).filter((x) => auditWords(x.text).length === 1), lang).toHaveLength(0); // no single-word card anywhere
    }
  });
  it('every card is a line of the conversations — or, once, the destination of the recommendation ("go to the police"), so the answer never needs "should"', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const lines = [...script(lang, 'asking-for-help'), ...script(lang, 'police-station')].map((l) => l.slice(5));
      for (const w of cardsOf(d)) {
        expect(w.line, `${lang} ${w.key}`).toBe(true);
        if (w.key === 'lost.line.go-police') { expect(w.text, lang).toBe(at(GO_POLICE, lang)); expect(hasChunk(at(N_POLICE, lang), w.text), lang).toBe(true); }
        else expect(lines, `${lang} ${w.key}`).toContain(w.text);
      }
    }
  });
  it('47. wrong options are pragmatically fair: never the answer, never a line that would ALSO answer that moment naturally', () => {
    // Lines where another tool fits too: "My phone was stolen." also answers "Are you okay?" / "Is everything okay?" / "Did you lose it?" /
    // "Did you lose your phone?"; "I can't find my phone." also answers "How can I help you?" and "Did you lose your phone?"; "I want to
    // report it." also answers "You should go to the police." — those are never wrong options there. ("Did you lose it?" comes right after
    // "I can't find my phone.": saying it again does not answer the question — a fair miss.)
    for (const lang of LANGS) {
      const d = day(lang);
      const FAIR: Record<string, string[]> = {
        [at(N_OKAY, lang)]: [PHONE_STOLEN], [at(F_OKAY, lang)]: [PHONE_STOLEN],
        [at(N_LOSE, lang)]: [PHONE_STOLEN], [at(F_LOSE, lang)]: [PHONE_STOLEN, CANT_FIND],
        [at(N_HELP, lang)]: [CANT_FIND, WANT_REPORT], [at(N_POLICE, lang)]: [WANT_REPORT],
      };
      for (const [i, r] of quickRounds(d)) {
        const wrong = r.options.filter((o) => !o.correct).map((o) => strip(o.itemId));
        expect(wrong, `${lang} step ${i}`).not.toContain(accepted(r));
        expect(new Set(r.options.map((o) => said(d, o))).size, `${lang} step ${i}`).toBe(r.options.length);
        for (const fair of FAIR[heardIn(d, r)] ?? []) expect(wrong, `${lang} step ${i} “${heardIn(d, r)}”`).not.toContain(fair);
      }
      // the conversations' misses follow the same rule
      for (const sc of SCENES) for (const n of d.dialogues[sc]!.nodes.filter((x) => x.who === 'you')) {
        const ok = strip(n.choices!.find((c) => c.correct)!.itemId);
        const miss = strip(n.choices!.find((c) => !c.correct)!.itemId);
        if (ok === CANT_FIND) expect(miss, lang).not.toBe(PHONE_STOLEN);
        if (ok === WAS_STOLEN) expect([PHONE_STOLEN, CANT_FIND], lang).not.toContain(miss);
        if (ok === PHONE_STOLEN) expect([CANT_FIND, WANT_REPORT], lang).not.toContain(miss);
      }
    }
  });
  it('every option anywhere is one of the learner\'s lines said as its core — or, in the final, the where-and-when with the other case\'s place and time', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const allowed = [...Object.values(TOOL_SAID).map((x) => x[IX[lang]]), at(F_BEACH, lang)];
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(allowed, `${lang} ${said(d, o)}`).toContain(said(d, o));
    }
  });
  it('sentences: the seven learner lines, the seven answered lines of the other people (whole), "Thank you!" and the help tool — the two old swap-in variants archived', () => {
    for (const lang of LANGS) {
      expect(day(lang).items.map((i) => strip(i.id)).sort(), lang).toEqual([
        'phrase.lost.cant-find', 'phrase.lost.have-passport', 'phrase.lost.on-the-bus', 'phrase.lost.phone-stolen', 'phrase.lost.want-report', 'phrase.lost.was-stolen', 'phrase.lost.where-police',
        'phrase.recovery.thank-you', 'phrase.recovery.what-mean',
        'reply.lost.are-you-okay', 'reply.lost.did-you-lose-it', 'reply.lost.go-to-police', 'reply.lost.have-passport-q', 'reply.lost.how-can-i-help', 'reply.lost.want-to-report', 'reply.lost.where-happen',
      ]);
    }
  });
});

/* ── 🔎 lost or stolen · 📝 the report — two semantic taps ─────────────────────────────────────── */

describe('comprehension — two lightweight semantic taps (25, 26, 38)', () => {
  it('25–26. "Did you lose it?" gets ONE lightweight check: what are they asking? 🔍 lost (it fell, you forgot it) ≠ 🏃 stolen (someone took it) — meaning, not grammar', () => {
    expect(LOST_TILES.map((t) => [t.id, t.emoji])).toEqual([['lost', '🔍'], ['stolen', '🏃']]);
    for (const t of LOST_TILES) expect(`${t.caption!.he} ${t.caption!.en}`).not.toMatch(GRAMMAR);
    for (const lang of LANGS) {
      const d = day(lang);
      const checks = d.steps.filter(isLostCheck);
      expect(checks.flatMap((s) => s.rounds.map((r) => [r.audio.en, r.correct])), lang).toEqual([[at(N_LOSE, lang), 'lost']]);
      expect(checks[0]!.quiet, lang).toBe(true);
      expect(primeAt(d, 'lost.line.lose'), lang).toBeLessThan(d.steps.findIndex(isLostCheck));
      expect(cardsOf(d).find((w) => w.key === 'lost.line.lose')!.meaning.en, lang).toMatch(/lost = it fell, or you forgot it/);
      expect(cardsOf(d).find((w) => w.key === 'lost.line.stolen')!.meaning.en, lang).toMatch(/stolen = someone took it/);
    }
  });
  it('38. "Do you want to report it?" — understood as A REQUEST TO MAKE AN OFFICIAL REPORT: its card says so, one semantic tap (📝 an official report ≠ 🔍 look for the phone again), then the answer', () => {
    expect(REPORT_TILES.map((t) => [t.id, t.emoji])).toEqual([['report', '📝'], ['search', '🔍']]);
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).find((w) => w.key === 'lost.line.report-q')!.meaning.en, lang).toMatch(/open an official report/);
      const check = d.steps.findIndex(isReportCheck);
      expect((d.steps[check] as VM).rounds.map((r) => [r.audio.en, r.correct]), lang).toEqual([[at(N_REPORT, lang), 'report']]);
      const [i] = quickRounds(d).find(([, r]) => accepted(r) === WANT_REPORT)!;
      expect(check, lang).toBeLessThan(i);
      expect(check, lang).toBeGreaterThan(primeAt(d, 'lost.line.report-q'));
    }
  });
  it('no other tap board: the two checks are the only visual matches', () => {
    for (const lang of LANGS) expect(stepsOf(day(lang), 'visualMatch').map((s) => s.tiles.map((t) => t.id).join('/')), lang).toEqual(['lost/stolen', 'report/search']);
  });
});

/* ── 💡 should / debería / devriez — one chip, never taught, never tested, never prior ─────────── */

describe('"should" — ONE non-blocking 💡 Recommendation chip; never taught, tested or prior (27–30)', () => {
  it('27. exactly one chip in the whole mission — on the FIRST time "You should go to the police." is heard (teaching); not in the conversation, No Help or the final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const c = chips(d);
      expect(c, lang).toHaveLength(1);
      const [i, r] = c[0]!;
      expect(heardIn(d, r), lang).toBe(at(N_POLICE, lang));
      expect(phaseOf(d, i), lang).toBe('teaching');
      const first = quickRounds(d).find(([, x]) => saysShould(lang, heardIn(d, x)))!;
      expect(first[0], lang).toBe(i);
      expect(r.note, lang).toEqual({ he: RECOMMENDATION[0], en: RECOMMENDATION[1] });
      for (const dl of Object.values(d.dialogues)) for (const n of dl.nodes) expect(n.cue, `${lang} ${n.id}`).toBeUndefined();
      expect(noHelp(d).rounds.some((x) => x.note), lang).toBe(false);
    }
  });
  it('27. the chip is non-blocking: no step of its own, no Continue, no tap, never spoken — the round plays the line itself; the chip is not a button', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const [i, r] = chips(d)[0]!;
      expect(d.steps[i]!.kind, lang).toBe('quickReply');
      expect((d.steps[i] as QR).rounds, lang).toHaveLength(1); // the chip rides on the answer screen
      const byId = new Map<string, BootcampItem>(d.items.map((x) => [x.id, x]));
      expect(quickReplyPrompt(r, byId).spoken!.en, lang).toBe(at(N_POLICE, lang)); // what is spoken: the line, not the chip
    }
    const src = readFileSync(fileURLToPath(new URL('./PracticeSteps.tsx', import.meta.url)), 'utf8');
    const chip = src.split('\n').find((l) => l.includes('round.note'))!;
    expect(chip).toMatch(/<span className="line-gloss"[^>]*data-gloss>\{L\(round\.note\)\}<\/span>/);
    expect(chip).not.toMatch(/button|onClick|speak/);
  });
  it('27. the chip says the FUNCTION — 💡 Recommendation / 💡 המלצה — never the word, never a translation, never grammar', () => {
    expect(RECOMMENDATION).toEqual(['💡 המלצה', '💡 Recommendation']);
    for (const c of RECOMMENDATION) expect(c, c).not.toMatch(/should|debería|devriez|כדאי|=|modal|verb|grammar|פועל|דקדוק|מודאלי/i);
  });
  it('28. should is never a production target: no learner sentence, option, card or item of the learner says it', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const i of d.items.filter((x) => strip(x.id).startsWith('phrase.'))) expect(saysShould(lang, i.text), `${lang} ${i.id}`).toBe(false);
      for (const [, r] of quickRounds(d)) for (const o of r.options) expect(saysShould(lang, said(d, o)), lang).toBe(false);
      for (const w of cardsOf(d)) expect(saysShould(lang, w.text), `${lang} ${w.key}`).toBe(false);
      for (const dl of Object.values(d.dialogues)) for (const n of dl.nodes) for (const c of n.choices ?? []) expect(saysShould(lang, c.en), lang).toBe(false);
    }
  });
  it('29. should is never cold-tested: the answer never depends on it — "go to the police" is taught first, the chip carries the function, and no tile, card or meaning asks about the word', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const [i] = chips(d)[0]!;
      expect(primeAt(d, 'lost.line.go-police'), lang).toBeLessThan(i);
      expect(primeAt(d, 'lost.line.where-police'), lang).toBeLessThan(i);
      for (const s of stepsOf(d, 'visualMatch')) for (const r of s.rounds) expect(saysShould(lang, r.audio.en), lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(/should|כדאי/i);
      // the only unprepared word of the mission (test 48), at the chip line
      expect(unpreparedWords(d, prior(lang).words, lang).every((w) => w.startsWith(`step ${i + 1} `)), lang).toBe(true);
    }
  });
  it('30. should does NOT become guaranteed prior: not covered here (its meaning is never shown), not taught, not in learnedBefore(lang, 26) — no card carries it', () => {
    for (const lang of LANGS) {
      const after = learnedBefore(lang, 26);
      expect(after.words.has(SHOULD[lang]), lang).toBe(false);
      expect(after.knowsChunk(at(N_POLICE, lang)), lang).toBe(false);
      const row = coverageOf(day(lang), lang, M25_CONCEPTS).find((x) => x.id === 'you-should')!;
      expect(row.covered, lang).toBe(false);
      expect(row.why, lang).toMatch(/meaning is never shown/);
      expect(teachingEncounters(day(lang)).some((e) => saysShould(lang, e.text)), lang).toBe(false);
      // …and what Mission 25 does add is exactly its own new words
      expect([...after.words].filter((w) => !prior(lang).words.has(w)).sort(), lang).toEqual(({
        en: ['bus', 'happen', 'lose', 'phone', 'police', 'report#tell-police', 'stolen'],
        es: ['autobús', 'comisaría', 'denunciarlo', 'encuentro', 'ocurrido', 'perdido', 'policía', 'robado', 'teléfono'],
        fr: ['bus', 'commissariat', 'déclaration', "l'a", "l'avez", 'passé', 'perdu', 'police', "qu'on", "s'est", 'trouve', 'téléphone', 'volé'],
      } as const)[lang].slice().sort());
    }
  });
});

/* ── 📁 CASE FILE — the information gap ──────────────────────────────────────────────────────── */

describe('📁 CASE FILE — a fact appears only once it is said; the case only moves forward (16–24)', () => {
  it('the opening is two short lines — no phrase list, no explanation page, no fact of the story', () => {
    for (const lang of LANGS) {
      const b = day(lang).steps[0] as Extract<BootcampStep, { kind: 'talk' }>;
      expect(b.kind).toBe('talk');
      expect(b.body.map((x) => x.en).join('\n')).toBe('📱 Your phone is gone.\n🆘 Get help.');
      expect(JSON.stringify([b.body, b.cta]), lang).not.toMatch(/bus|morning|left|near|police|report|passport|stolen|grammar|אוטובוס|בוקר|משמאל|משטרה|דרכון|נגנב|דקדוק/i);
    }
  });
  it('16. the case file starts with every row unknown — seven "?"', () => {
    const html = renderToStaticMarkup(createElement(HotelStaySummary, { text: `📁 CASE FILE ¦ ${caseFile(CASE_STAGES.start)[1]} ¦ Go` }));
    expect(html.match(/data-known="false"/g)).toHaveLength(7);
    expect(html).not.toMatch(/data-known="true"/);
    for (const lang of LANGS) expect(boards(day(lang))[0]!.slice(1), lang).toEqual([['📱 Phone → ?', '⚠️ Lost or stolen → ?', '👮 Police → ?'], ['📍 Where → ?', '🌅 When → ?', '📝 Report → ?', '🪪 Passport → ?']]);
    expect(splitTimeBoard(`📁 CASE FILE ¦ ${caseFile(CASE_STAGES.start)[1]} ¦ Go`)!.plan!.map((c) => c.day)).toEqual(['🔎 What happened', '📋 The report']);
    expect(caseFile(CASE_STAGES.start)[0]).toMatch(/^🔎 מה קרה: .* ‖ 📋 הדיווח: /);
  });
  it('17–23. each row turns only AFTER its line: 📱 missing after "I can\'t find my phone." · ⚠️ maybe stolen after "I think it was stolen." · 👮 near · left after the passer-by says it (and you asked) · ⚠️ stolen after "My phone was stolen." · 📍 bus / 🌅 this morning after you say it · 📝 yes after you agree · 🪪 yes after the conversation', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const answeredAt = (id: string): number => quickRounds(d).find(([, r]) => accepted(r) === id)![0];
      expect(firstShown(d, '📱 Phone → missing'), lang).toBeGreaterThan(answeredAt(CANT_FIND));
      expect(firstShown(d, '⚠️ Lost or stolen → maybe stolen'), lang).toBeGreaterThan(answeredAt(WAS_STOLEN));
      expect(firstShown(d, '👮 Police → near · on the left'), lang).toBeGreaterThan(answeredAt(WHERE_POLICE));
      expect(firstShown(d, '👮 Police → near · on the left'), lang).toBeGreaterThan(primeAt(d, 'lost.line.near-left'));
      expect(firstShown(d, '⚠️ Lost or stolen → stolen'), lang).toBeGreaterThan(answeredAt(PHONE_STOLEN));
      expect(firstShown(d, '📍 Where → on the bus'), lang).toBeGreaterThan(answeredAt(ON_THE_BUS));
      expect(firstShown(d, '🌅 When → this morning'), lang).toBeGreaterThan(answeredAt(ON_THE_BUS));
      expect(firstShown(d, '📝 Report → yes'), lang).toBeGreaterThan(answeredAt(WANT_REPORT));
      expect(firstShown(d, '🪪 Passport → yes'), lang).toBeGreaterThan(lastDialogueAt(d));
      // 18–23 one step at a time: each fact is ON the very next board after its answer
      for (const [row, id] of [['📱 Phone → missing', CANT_FIND], ['⚠️ Lost or stolen → maybe stolen', WAS_STOLEN], ['👮 Police → near · on the left', WHERE_POLICE], ['⚠️ Lost or stolen → stolen', PHONE_STOLEN], ['📍 Where → on the bus', ON_THE_BUS], ['📝 Report → yes', WANT_REPORT]] as const) {
        expect(firstShown(d, row), `${lang} ${row}`).toBe(boards(d).find(([k]) => k > answeredAt(id))![0]);
      }
    }
  });
  it('17. no NPC fact leaks early: nowhere on screen — not a board, a card intro, a label, a tile or the opening — before the line that says it (near / left · bus / morning · report · passport)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const nearCard = primeAt(d, 'lost.line.near-left');
      const leak = (i: number): string => JSON.stringify([boardText(d.steps[i]!), d.steps[i]!.kind === 'talk' ? d.steps[i] : null, d.steps[i]!.kind === 'visualMatch' ? (d.steps[i] as VM).tiles : null]);
      for (let i = 0; i < nearCard; i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/near|left|קרוב|משמאל|⬅️/i);
      for (let i = 0; i < primeAt(d, 'lost.line.bus'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/bus|this morning|אוטובוס|הבוקר|🚌/i);
      // no picture carries a fact: the slots use neutral context or semantic emoji — a scene, never a place, a time or a side
      for (const s of Object.values(M25_SLOTS)) expect(s.emoji, lang).not.toMatch(/⬅️|➡️|🕗|🌅|🚌.*🌅/);
    }
  });
  it('24. the case never regresses: each row only moves forward, board after board — and it ends ✅ CASE STARTED, every row known', () => {
    const rank: Record<string, number> = { '?': 0, missing: 1, 'maybe stolen': 1, stolen: 2, 'near · on the left': 1, 'on the bus': 1, 'this morning': 1, yes: 1 };
    for (const lang of LANGS) {
      const seq = boards(day(lang)).map(([, a, b]) => [...a, ...b].map((r) => rank[r.split(' → ')[1]!]!));
      for (let k = 1; k < seq.length; k++) seq[k]!.forEach((v, j) => expect(v, `${lang} board ${k} row ${j}`).toBeGreaterThanOrEqual(seq[k - 1]![j]!));
      const [, story, report] = boards(day(lang)).at(-1)!;
      expect([...story, ...report].every((r) => !r.includes('?')), lang).toBe(true);
    }
    expect(CASE_STARTED[1]).toBe('📁 CASE FILE ¦ 🔎 What happened: 📱 Phone → missing / ⚠️ Lost or stolen → stolen / 👮 Police → near · on the left ‖ 📋 The report: 📍 Where → on the bus / 🌅 When → this morning / 📝 Report → yes / 🪪 Passport → yes ¦ ✅ CASE STARTED — you said what happened, found the police and opened a report. In another case too.');
    const html = renderToStaticMarkup(createElement(HotelStaySummary, { text: CASE_STARTED[1] }));
    expect(html.match(/data-known="true"/g)).toHaveLength(7);
  });
  it('59. the case state is plain serialisable data, and restoring it never shows a fact early', () => {
    for (const s of Object.values(CASE_STAGES) as CaseState[]) {
      const back = JSON.parse(JSON.stringify(caseState(s))) as ReturnType<typeof caseState>;
      expect(back).toEqual(caseState(s));
      expect(back.phone !== null).toBe(s.phone === 'missing');
      expect(back.police !== null).toBe(s.police);
      expect(back.where !== null).toBe(s.where);
      expect(back.when !== null).toBe(s.when);
      expect(back.report !== null).toBe(s.report);
      expect(back.passport !== null).toBe(s.passport);
    }
    expect(caseState(CASE_STAGES.start)).toEqual({ phone: null, incident: null, police: null, where: null, when: null, report: null, passport: null });
    expect(caseState(CASE_STAGES.done)).toEqual({ phone: 'missing', incident: 'stolen', police: { near: true, side: 'left' }, where: 'bus', when: 'this-morning', report: true, passport: true });
    for (const lang of LANGS) { const d = day(lang); expect(JSON.parse(JSON.stringify(d))).toEqual(d); }
  });
});

/* ── NO HELP · the final ─────────────────────────────────────────────────────────────────────── */

describe('NO HELP — exactly the five tools (42–43)', () => {
  it('42–43. straight after the two conversations: one speed run of five — are you okay · lost? · the police · how can I help · report? — no meaning, no card, no board, no chip; never passport, bus, thank you, good luck or left', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const nh = noHelp(d);
      expect(d.steps.indexOf(nh), lang).toBe(lastDialogueAt(d) + 1);
      expect(nh.challenge, lang).toBe(true);
      expect(nh.label, lang).toBeUndefined();
      expect(nh.rounds.map((r) => heardIn(d, r)), lang).toEqual([at(N_OKAY, lang), at(N_LOSE, lang), at(N_POLICE, lang), at(N_HELP, lang), at(N_REPORT, lang)]);
      expect(nh.rounds.map(accepted), lang).toEqual([...TOOLS]);
      for (const r of nh.rounds) { expect(r.note, lang).toBeUndefined(); for (const o of r.options) expect([...TOOLS], lang).toContain(strip(o.itemId)); }
      expect(JSON.stringify(nh), lang).not.toMatch(/passport|pasaporte|passeport|bus|autobús|morning|mañana|matin|Thank you|Gracias|Merci|luck|suerte|chance|left|izquierda|gauche/i);
    }
  });
});

describe('THE FINAL — ANOTHER CASE: the same five jobs, another place and time (44–46)', () => {
  it('44. after the video: ONE quick reply of five — missing · stolen · find the police · where and when · report — with other people\'s words', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const f = finalRun(d);
      expect(f.kind, lang).toBe('quickReply');
      expect(f.label, lang).toEqual({ he: ANOTHER_CASE[0], en: ANOTHER_CASE[1] });
      expect(f.rounds.map((r) => heardIn(d, r)), lang).toEqual([at(F_OKAY, lang), at(F_LOSE, lang), at(F_STATION, lang), at(F_HAPPEN, lang), at(F_REPORT, lang)]);
      expect(f.rounds.map(accepted), lang).toEqual([CANT_FIND, WAS_STOLEN, WHERE_POLICE, ON_THE_BUS, WANT_REPORT]);
      expect(said(d, f.rounds[3]!.options.find((o) => o.correct)!), lang).toBe(at(F_BEACH, lang));
    }
  });
  it('45. the final uses only verified-prior details (learnedBefore(lang, 25)) or this mission\'s own words — "Is everything okay?" (Mission 14), the beach, yesterday, "there\'s … near here"', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const taught = new Set(teachingEncounters(d).flatMap((e) => auditWords(e.text)));
      for (const line of [at(F_OKAY, lang), at(F_LOSE, lang), at(F_STATION, lang), at(F_HAPPEN, lang), at(F_REPORT, lang), at(F_BEACH, lang)]) {
        for (const w of senseWords(line, lang)) expect(prior(lang).words.has(w) || taught.has(w.split('#')[0]!), `${lang} “${w}” in “${line}”`).toBe(true);
      }
      expect(prior(lang).knowsChunk(at(F_OKAY, lang)), lang).toBe(true);
      for (const w of auditWords(at(F_BEACH, lang))) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
    }
  });
  it('46. no canonical fact replay: no bus, no morning, no left, no "near here, on the left" — not even as a wrong option; and no line of the final is a line of the conversations', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const f = finalRun(d);
      const all = JSON.stringify(f.rounds.map((r) => [heardIn(d, r), r.options.map((o) => said(d, o))]));
      expect(all, lang).not.toMatch(/bus|autobús|morning|mañana|matin|left|izquierda|gauche/i);
      const canonical = [...script(lang, 'asking-for-help'), ...script(lang, 'police-station')].map((l) => l.slice(5));
      for (const r of f.rounds) expect(canonical, lang).not.toContain(heardIn(d, r));
      for (const r of f.rounds) expect(r.note, lang).toBeUndefined();
    }
  });
});

/* ── bloat guards ────────────────────────────────────────────────────────────────────────────── */

describe('bloat guards — one story, not a lesson (10–15, 60–63)', () => {
  it('14. INTERACTION BUDGET: 18 meaningful interactions (hard ceiling 20): 8 teaching / comprehension · 5 no help · 5 final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(interactions(d), lang).toBe(18);
      expect(interactions(d), lang).toBeLessThanOrEqual(20);
      expect(interactions({ ...d, steps: d.steps.slice(0, dialogueAt(d)) }), lang).toBe(8);
      expect(interactions({ ...d, steps: d.steps.slice(lastDialogueAt(d) + 1, videoAt(d)) }), lang).toBe(5);
      expect(interactions({ ...d, steps: d.steps.slice(videoAt(d) + 1) }), lang).toBe(5);
      // no card bloat: three card screens, never two in a row, each followed by an action
      expect(stepsOf(d, 'prime').map((p) => p.words.length), lang).toEqual([3, 3, 5]);
      d.steps.forEach((s, i) => { if (s.kind === 'prime') expect(['quickReply', 'visualMatch'], `${lang} step ${i}`).toContain(d.steps[i + 1]!.kind); });
    }
  });
  it('15. a successful run costs at most 60 taps — 58 by this model (one tap per screen, two per answer; two conversations of four turns); measured in Chrome: 57 (the first conversation flows straight into the second)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const turns = SCENES.reduce((k, sc) => k + cinematicTranscript(d.dialogues[sc]!).filter((l) => l.who === 'you').length, 0);
      expect(turns, lang).toBe(8);
      const screens = d.steps.filter((s) => s.kind === 'talk' || s.kind === 'prime' || s.kind === 'receipt').length;
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBe(58);
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBeLessThanOrEqual(60);
      expect(stepsOf(d, 'receipt'), lang).toHaveLength(2); // the case before the conversations, and the result — no other passive card
    }
  });
  it('10. no grammar lesson: no passive, no "was stolen" rule, no report noun / verb, no modal, no tense — anywhere the learner reads', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(appCopy(d), lang).not.toMatch(GRAMMAR);
      expect(stepsOf(d, 'tool').length + stepsOf(d, 'replies').length + stepsOf(d, 'quiz').length + stepsOf(d, 'swipe').length + stepsOf(d, 'matchPairs').length + stepsOf(d, 'ambush').length + stepsOf(d, 'miniMap').length + stepsOf(d, 'swap').length, lang).toBe(0);
    }
  });
  it('11. no sentence builder', () => { for (const lang of LANGS) expect(stepsOf(day(lang), 'sentenceBuilder'), lang).toHaveLength(0); });
  it('12. no Flex Round: no transfer-only step, no "flex" copy — ANOTHER CASE is the transfer', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(/flex|גמיש|🔁/i);
    }
  });
  it('13. no vocabulary deck: no police, theft, object, emergency or direction list — one story (no wallet, bag, passport-lost, right, thief, ambulance)', () => {
    for (const lang of LANGS) for (const t of speakable(day(lang))) expect(t, lang).not.toMatch(/\b(wallet|bag|thief|robber|officer|ambulance|emergency|help!|right|straight|cartera|bolso|ladrón|ambulancia|derecha|portefeuille|sac|voleur|ambulance|droite)\b/i);
    for (const lang of LANGS) expect(cardsOf(day(lang)).filter((w) => auditWords(w.text).length === 1), lang).toHaveLength(0); // no word cards
  });
  it('60–63. no score, no XP, no streak, no timer', () => {
    for (const lang of LANGS) {
      expect(appCopy(day(lang)), lang).not.toMatch(SCOREBOARD);
      expect(appCopy(day(lang)), lang).not.toMatch(/\bXP\b/);
      expect(appCopy(day(lang)), lang).not.toMatch(/streak|רצף/i);
      expect(appCopy(day(lang)), lang).not.toMatch(/timer|seconds|טיימר|שניות/i);
    }
    expect(CASE_STARTED.join(' ')).not.toMatch(SCOREBOARD);
  });
});

/* ── the conversations, audio ────────────────────────────────────────────────────────────────── */

describe('the supported conversations — once each (54), a miss is asked again slowly (55–56), audio never blocks (57–58)', () => {
  it('54. BOTH canonical scenes run ONCE, in order, supported (not cold): translations on, every line glossed — after everything is taught', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(stepsOf(d, 'dialogue').map((s) => s.dialogueId), lang).toEqual([...SCENES]);
      expect(lastDialogueAt(d) - dialogueAt(d), lang).toBe(1);
      for (const sc of SCENES) {
        expect(d.dialogues[sc]!.cold, lang).toBeUndefined();
        for (const l of cinematicTranscript(d.dialogues[sc]!)) { expect(l.he, lang).toBeTruthy(); if (lang !== 'en') expect(l.tr?.en, lang).toBeTruthy(); }
      }
      expect(dialogueAt(d), lang).toBeGreaterThan(primeAt(d, 'lost.line.want-report'));
      expect(d.steps.slice(dialogueAt(d), lastDialogueAt(d) + 1).every((s) => s.kind === 'dialogue'), lang).toBe(true); // no teaching between them
    }
  });
  it('55. a first miss: the other person repeats the SAME line, slowly — then the same choice comes back (once per turn)', () => {
    for (const lang of LANGS) for (const sc of SCENES) {
      const dl = day(lang).dialogues[sc]!;
      const slow = dl.nodes.filter((n) => n.slow);
      expect(slow.length, `${lang} ${sc}`).toBe(sc === 'police-station' ? 5 : 4); // four re-asks (+ the help tool's repeat of the same line)
      for (const n of slow) {
        const turn = dl.nodes.find((x) => x.id === n.next)!;
        const asked = dl.nodes.find((x) => x.next === turn.id && !x.slow)!;
        expect(n.en, `${lang} ${n.id}`).toBe(asked.en);
      }
    }
  });
  it('the conversation-help toolkit stays global: "Where did it happen?" (at natural speed) also offers "What does that mean?" — the officer says the SAME line again, slowly; no new line, never a wrong answer', () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['police-station']!;
      const asked = dl.nodes.find((n) => n.en === at(N_HAPPEN, lang) && !n.slow)!;
      expect(asked.fast, lang).toBe(true);
      const turn = dl.nodes.find((n) => n.id === asked.next)!;
      const help = turn.choices!.find((c) => strip(c.itemId) === 'phrase.recovery.what-mean')!;
      expect(help.correct, lang).toBe(true);
      const again = dl.nodes.find((n) => n.id === help.next)!;
      expect([again.who, again.slow, again.en, again.next], lang).toEqual(['npc', true, at(N_HAPPEN, lang), turn.id]);
      // the only help tool of the mission, and only here
      const tools = Object.values(day(lang).dialogues).flatMap((x) => x.nodes.flatMap((n) => (n.choices ?? []).map((c) => strip(c.itemId)))).filter((id) => id.startsWith('phrase.recovery.') && id !== 'phrase.recovery.thank-you');
      expect(tools, lang).toEqual(['phrase.recovery.what-mean']);
    }
  });
  it('56. no lecture on a miss: no coaching, no explanation beat, no answer dump — only the line again', () => {
    for (const lang of LANGS) for (const sc of SCENES) {
      const dl = day(lang).dialogues[sc]!;
      expect(dl.coaching, lang).toBeUndefined();
      for (const n of dl.nodes) { for (const c of n.choices ?? []) expect(c.coach, lang).toBeUndefined(); expect(n.cue, lang).toBeUndefined(); }
      expect(dl.nodes.filter((n) => n.who === 'npc').length, `${lang} ${sc}`).toBe(5 + 4 + (sc === 'police-station' ? 1 : 0)); // five lines + four slow re-asks (+ the help tool's slow repeat), nothing else
    }
  });
  afterEach(() => vi.unstubAllGlobals());
  it('57. every answered line shows the choices AT ONCE, while its audio plays in parallel — nothing waits for the audio', async () => {
    for (const lang of LANGS) for (const sc of SCENES) {
      const dl = day(lang).dialogues[sc]!;
      const answered = dl.nodes.filter((n) => answersFollow(dl, n));
      expect(answered.length, `${lang} ${sc}`).toBe(sc === 'police-station' ? 9 : 8); // four lines + four slow re-asks (+ the help tool's repeat)
      for (const n of answered) {
        const calls: string[] = [];
        let finish: (r: SpeakResult) => void = () => undefined;
        runNpcBeat(dl, n, { speak: () => { calls.push('speak'); return new Promise<SpeakResult>((r) => { finish = r; }); }, go: (next) => calls.push(`go:${next}`), end: () => calls.push('end'), later: (fn) => fn(), cancelled: () => false });
        expect(calls, `${lang} ${n.id}`).toEqual(['speak', `go:${n.next}`]);
        finish('ended'); await Promise.resolve();
      }
    }
  });
  it('58. answering mid-line stops the other person\'s line: your answer replaces it — nothing overlaps', async () => {
    class U { text: string; lang = ''; rate = 1; voice: unknown = null; volume = 1; onend: (() => void) | null = null; onerror: ((e: { error: string }) => void) | null = null; constructor(t: string) { this.text = t; } }
    const synth = { speaking: false, current: null as U | null, getVoices: () => [{ name: 'Samantha', lang: 'en-US', localService: true, default: true }], addEventListener() {}, removeEventListener() {}, resume() {},
      cancel() { const u = this.current; this.speaking = false; this.current = null; u?.onerror?.({ error: 'canceled' }); }, speak(u: U) { this.current = u; this.speaking = true; } };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', U);
    vi.resetModules();
    const tts = await import('../../shared/audio/tts.js');
    const q = tts.speak(N_POLICE[0], 'en');
    void tts.speak('Where is the police station?', 'en');
    expect(await q).toBe('interrupted');
    expect(synth.current?.text).toBe('Where is the police station?');
    tts.cancelSpeech();
  });
});

/* ── coverage ────────────────────────────────────────────────────────────────────────────────── */

describe('coverage: every meaningful chunk, accounted for (52)', () => {
  it('every chunk is really in the frozen conversations, and the chunks account for every word of them', () => {
    for (const lang of LANGS) {
      const lines = LOCKED[lang].flat().map((l) => l.slice(5));
      for (const c of M25_CONCEPTS) expect(lines.some((l) => hasChunk(l, c.chunk[lang])), `${lang} ${c.id}`).toBe(true);
      const known = new Set(M25_CONCEPTS.flatMap((c) => plain(c.chunk[lang]).trim().split(' ')));
      for (const l of lines) for (const w of plain(l).trim().split(' ')) expect(known.has(w), `${lang}: “${w}” in “${l}”`).toBe(true);
    }
  });
  for (const lang of LANGS) it(`52. ${lang}: every chunk is COVERED here, VERIFIED PRIOR, CONTEXT ONLY — or the chip ("${SHOULD[lang]}") — the five tools and the key comprehension lines always covered`, () => {
    const rows = coverageOf(day(lang), lang, M25_CONCEPTS);
    for (const row of rows) {
      const c = M25_CONCEPTS.find((x) => x.id === row.id)!;
      if (prior(lang).knowsChunk(c.chunk[lang]) || M25_CONTEXT_ONLY.includes(row.id) || M25_CHIP_ONLY.includes(row.id)) continue;
      expect(row.covered, `${lang} ${row.id}: ${row.why}`).toBe(true);
    }
    expect([...M25_CONTEXT_ONLY]).toEqual(['near-here', 'good-luck', 'start-report']);
    expect([...M25_CHIP_ONLY]).toEqual(['you-should']);
    for (const id of [...M25_CONTEXT_ONLY, ...M25_CHIP_ONLY]) expect(rows.find((r) => r.id === id)!.total, `${lang} ${id} still met`).toBeGreaterThanOrEqual(1);
    for (const id of ['cant-find', 'was-stolen', 'where-police', 'phone-stolen', 'want-report', 'did-you-lose-it', 'go-to-police', 'where-happen', 'on-the-bus', 'report-q']) expect(rows.find((r) => r.id === id)!.covered, `${lang} ${id}`).toBe(true);
    // context only = never tested; the chip line is tested only as a whole prompt, its answer carried by "go to the police"
    const { tested } = { tested: quickRounds(day(lang)).flatMap(([, r]) => [heardIn(day(lang), r), ...r.options.map((o) => said(day(lang), o))]) };
    for (const id of M25_CONTEXT_ONLY) expect(tested.some((t) => hasChunk(t, M25_CONCEPTS.find((c) => c.id === id)!.chunk[lang])), `${lang} ${id}`).toBe(false);
  });
  it('a card is a teaching encounter; a board, a chip or a quick reply never is', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const e of teachingEncounters(d)) expect(d.steps[e.step]!.kind, lang).toBe('prime');
    }
  });
});

/* ── visuals, the companion, video ───────────────────────────────────────────────────────────── */

describe('visuals, the companion and video (66–68)', () => {
  it('the arc: 📱 PHONE GONE → 🔎 LOST OR STOLEN? → 👮 FIND POLICE → 📝 THE CASE FILE → 🎬 two conversations → ⚡ NO HELP → 📁 ANOTHER CASE → ✅ CASE STARTED', () => {
    const kinds = day('en').steps.map((s) => (s.kind === 'video' ? `video:${s.mode}` : (s.kind === 'quickReply' || s.kind === 'visualMatch') && s.challenge ? `${s.kind}:speed` : s.kind));
    expect(kinds).toEqual([
      'talk',
      'prime', 'quickReply', 'visualMatch', 'quickReply', // 📱 can't find → 🔎 lost? (what are they asking) → stolen
      'prime', 'quickReply', // 👮 the police → where is the police station? (💡 Recommendation)
      'prime', 'quickReply', 'quickReply', 'visualMatch', 'quickReply', 'receipt', // 📝 stolen → where / when → report? (what is the officer asking) → I want to report it
      'dialogue', 'dialogue',
      'quickReply:speed',
      'video:again',
      'quickReply', 'receipt', 'summary',
    ]);
    expect(stepsOf(day('en'), 'prime').map((p) => p.label?.en)).toEqual(['📱 PHONE GONE', '👮 FIND POLICE', '📝 FILE THE REPORT']);
  });
  it('67. visual slots: READY artwork resolves; sensitive facts stay deterministic; the manifest names every slot', () => {
    expect(Object.keys(M25_SLOTS)).toEqual(['phone-missing', 'lost-or-stolen', 'police-station', 'police-desk', 'bus-morning', 'report']);
    expect(Object.keys(M25_PROPS)).toEqual(['case-file']);
    for (const slot of [...Object.values(M25_SLOTS), ...Object.values(M25_PROPS)]) {
      expect(slot.emoji).toBeTruthy();
      if (slot.image) expect(existsSync(fileURLToPath(new URL(`../../../public/${slot.image}`, import.meta.url)))).toBe(true);
    }
    expect(M25_SLOTS['lost-or-stolen'].image).toBeUndefined();
    expect(M25_SLOTS.report.image).toBeUndefined();
    expect(M25_PROPS['case-file'].image).toBeUndefined();
    expect(M25_SLOTS['police-station'].image).toBe(M25_SLOTS['police-desk'].image);
    const manifest = readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION25_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
    expect(manifest).toMatch(/READY/);
    for (const key of [...Object.keys(M25_SLOTS), ...Object.keys(M25_PROPS)]) expect(manifest, key).toContain(`\`${key}\``);
  });
  it('artwork reveals no transport or desk context on earlier cards', () => {
    for (const lang of LANGS) {
      const cards = cardsOf(day(lang));
      const keysWith = (image: string | undefined) => cards.filter((w) => w.image === image).map((w) => strip(w.key));
      expect(keysWith(M25_SLOTS['phone-missing'].image)).toEqual(['lost.line.cant-find']);
      expect(keysWith(M25_SLOTS['bus-morning'].image)).toEqual(['lost.line.bus']);
      expect(keysWith(M25_SLOTS['police-desk'].image)).toEqual([
        'lost.line.go-police', 'lost.line.where-police', 'lost.line.near-left',
        'lost.line.phone-stolen', 'lost.line.where-happen',
      ]);
    }
  });
  it('68. every card picture comes from a slot, the same in every language', () => {
    const looks = new Set(Object.values(M25_SLOTS).map((s) => s.image ?? s.emoji));
    const pics = (lang: CoverageLang) => cardsOf(day(lang)).map((w) => [w.key, w.image ?? w.emoji]);
    for (const lang of LANGS) for (const [key, pic] of pics(lang)) expect(looks, `${lang} ${key}`).toContain(pic);
    expect(pics('es')).toEqual(pics('en'));
    expect(pics('fr')).toEqual(pics('en'));
  });
  it('the companion introduces the two taps as comprehension — what they are asking you — never the learner\'s answer', () => {
    const d = day('en');
    expect(coachFor(d.steps, d.steps.findIndex((s) => s.kind === 'visualMatch'), BOOTCAMP_PLAN[24]!.id)!.line.en).toBe('Listen — and tap what they are asking you.');
  });
  it('66. video: the standard resolver ({lang}_25.mp4) — no Mission 25 file in any language today, so the step is safely skipped; replay keeps progress', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const video = missionVideo(lang, BOOTCAMP_PLAN[24]!.day);
      expect(Boolean(video), lang).toBe(existsSync(fileURLToPath(new URL(`../../../public/videos/${lang}/${lang}_25.mp4`, import.meta.url))));
      expect(d.steps.filter((s) => s.kind === 'video').map((s) => (s as { mode: string }).mode)).toEqual(['again']);
      const phases = missionPhases(d);
      for (let i = phases.practiceStart; i < d.steps.length; i++) {
        const kind = d.steps[i]!.kind;
        expect(practiceReplay({ hasVideo: Boolean(video), hasConversation: true, stepKind: kind, index: i })).toBe(video ? (kind === 'video' ? null : 'watch') : (i === 0 ? 'listen' : null));
      }
    }
  });
  it('the other people\'s lines that the cards gloss are the locked ones (lost?, near / left, where did it happen, report?)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const [key, line] of [['lost.line.lose', N_LOSE], ['lost.line.near-left', N_NEAR], ['lost.line.where-happen', N_HAPPEN], ['lost.line.report-q', N_REPORT]] as const) {
        expect(cardsOf(d).find((w) => w.key === key)!.text, `${lang} ${key}`).toBe(at(line, lang));
      }
    }
  });
});
