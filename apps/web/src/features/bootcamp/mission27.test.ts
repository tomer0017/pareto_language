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
import { coverageOf, encounters, hasChunk, plain, type CoverageLang } from './mission01Coverage.js';
import { M27_CLASS, M27_CONCEPTS, M27_CONTEXT_ONLY, M27_SECONDARY, type M27Class } from './mission27Coverage.js';
import { missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import {
  ANOTHER_EMERGENCY, BOARD_TITLE, CALL_COMPLETE, EMERGENCY_STAGES, FINAL_STAY_TILES, F_BEACH, F_HELP, F_STAY, F_WHERE, F_WHICH, F_WRONG, HURT_TILES, M27_PROPS, M27_SLOTS, N_ARE_YOU_HURT, N_CALM_HURT, N_END,
  N_ON_WAY_WHERE, N_SERVICES, N_STAY, N_WHATS_WRONG, N_WHERE, N_WHICH, OTHER_WRONG, SAID, SECONDARY, STAY_TILES, TOOLS, Y_AMBULANCE, Y_HELP, Y_HURT, Y_HURT_SAID, Y_STATION, Y_STAY,
  emergencyBoard, type EmergencyState,
} from './practiceEmergency.js';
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
 * Mission 27 — Emergency: ONE SHORT SOS CALL. Ask for help → who is hurt → an ambulance → where you are → the
 * instruction to stay → ✅ CALL COMPLETE. Four production lines said whole (and one supported line, "Okay, I'll stay
 * here."); the dispatcher's questions and instruction are COMPREHENSION (a card, and one meaning tap for "Are you hurt?"
 * and for the instruction); "Okay, stay calm.", "An ambulance is on the way." and "Help is on the way. You're doing
 * everything right." are CONTEXT ONLY. A 🚨 EMERGENCY CALL board reveals each fact only once it is said. No grammar, no
 * builder, no Flex, no deck, no first aid. Numbered tests follow the brief (1–72).
 */
const LANGS = ['en', 'es', 'fr'] as const;
const IX = { en: 0, fr: 1, es: 2 } as const;
const day = (lang: CoverageLang, n = 27): BootcampDayContent => missionContent(lang, n);
const strip = (id: string | undefined): string => (id ?? '').replace(/^[a-z]{2}\./, '');
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const stepsOf = <K extends BootcampStep['kind']>(d: BootcampDayContent, kind: K): Extract<BootcampStep, { kind: K }>[] => d.steps.filter((s): s is Extract<BootcampStep, { kind: K }> => s.kind === kind);
const text = (d: BootcampDayContent, id: string | undefined): string => d.items.find((i) => i.id === id)?.text ?? '';
const script = (lang: CoverageLang): string[] => cinematicTranscript(day(lang).dialogues['emergency']!).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`);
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
const isHurtCheck = tilesAre(HURT_TILES);
const isStayCheck = tilesAre(STAY_TILES);
const isFinalStay = tilesAre(FINAL_STAY_TILES);
const interactions = (d: BootcampDayContent): number => d.steps.reduce((k, s) => k + (s.kind === 'quickReply' || s.kind === 'miniMap' || s.kind === 'visualMatch' || s.kind === 'sentenceBuilder' || s.kind === 'swap' ? s.rounds.length
  : s.kind === 'replies' ? s.replyIds.length : s.kind === 'matchPairs' ? s.pairs.length : s.kind === 'quiz' ? 1 : 0), 0);
const quickRounds = (d: BootcampDayContent, from = 0, to = d.steps.length) => d.steps.slice(from, to).flatMap((s, i) => (s.kind === 'quickReply' ? s.rounds.map((r) => [from + i, r] as const) : []));
const phaseOf = (d: BootcampDayContent, i: number): 'teaching' | 'no help' | 'final' => (i < dialogueAt(d) ? 'teaching' : i < videoAt(d) ? 'no help' : 'final');
const noHelp = (d: BootcampDayContent): QR => d.steps.slice(dialogueAt(d) + 1, videoAt(d)).find((s) => s.kind === 'quickReply') as QR;
const finalSteps = (d: BootcampDayContent): BootcampStep[] => d.steps.slice(videoAt(d) + 1).filter((s) => s.kind === 'quickReply' || s.kind === 'visualMatch');
const finalRounds = (d: BootcampDayContent) => quickRounds(d, videoAt(d) + 1);
const memo = new Map<string, ReturnType<typeof learnedBefore>>();
const learned = (lang: CoverageLang, n: number) => { const k = `${lang}:${n}`; if (!memo.has(k)) memo.set(k, learnedBefore(lang, n)); return memo.get(k)!; };
const prior = (lang: CoverageLang) => learned(lang, 27);
const after = (lang: CoverageLang) => learned(lang, 28);
const [HELP, HURT, AMBULANCE, STATION] = TOOLS;
const [POLICE, HOLIDAY, STAY] = OTHER_WRONG;
const CARD: Record<string, string> = { [HELP]: 'emerg.line.need-help', [HURT]: 'emerg.line.someone-hurt', [AMBULANCE]: 'emerg.line.call-ambulance', [STATION]: 'emerg.line.station', [STAY]: 'emerg.line.stay-here' };
const withoutCard = (d: BootcampDayContent, ...keys: string[]): BootcampDayContent => ({ ...d, steps: d.steps.map((s) => (s.kind === 'prime' ? { ...s, words: s.words.filter((w) => !keys.includes(w.key ?? '')) } : s)) });

/** The brief's canonical dialogue — compared EXACTLY (no normalisation was needed). */
const LOCKED: Record<CoverageLang, string[]> = {
  en: ["NPC: Emergency services — what's wrong?", 'YOU: I need help.', 'NPC: Okay, stay calm. Are you hurt?', 'YOU: No, but someone is hurt.', 'NPC: Do you need an ambulance or the police?', 'YOU: Please call an ambulance.', 'NPC: An ambulance is on the way. Where are you?', "YOU: I'm at the train station.", 'NPC: Good. Stay there, and stay with the person.', "YOU: Okay, I'll stay here.", "NPC: Help is on the way. You're doing everything right."],
  es: ['NPC: Emergencias — ¿qué ocurre?', 'YOU: Necesito ayuda.', 'NPC: De acuerdo, mantenga la calma. ¿Está herido?', 'YOU: No, pero hay alguien herido.', 'NPC: ¿Necesita una ambulancia o a la policía?', 'YOU: Llame a una ambulancia, por favor.', 'NPC: Una ambulancia va en camino. ¿Dónde está?', 'YOU: Estoy en la estación de tren.', 'NPC: Muy bien. Quédese ahí, y quédese con la persona.', 'YOU: De acuerdo, me quedo aquí.', 'NPC: La ayuda va en camino. Lo está haciendo todo bien.'],
  fr: ['NPC: Services d’urgence — qu’est-ce qui se passe ?', 'YOU: J’ai besoin d’aide.', 'NPC: D’accord, restez calme. Vous êtes blessé ?', 'YOU: Non, mais quelqu’un est blessé.', 'NPC: Vous avez besoin d’une ambulance ou de la police ?', 'YOU: Appelez une ambulance, s’il vous plaît.', 'NPC: Une ambulance arrive. Où êtes-vous ?', 'YOU: Je suis à la gare.', 'NPC: Très bien. Restez là, et restez avec la personne.', 'YOU: D’accord, je reste ici.', 'NPC: Les secours arrivent. Vous faites tout ce qu’il faut.'],
};
/** The brief's Hebrew support, line by line. */
const HEBREW = ['שירותי חירום — מה קרה?', 'אני צריך עזרה.', 'טוב, תישאר רגוע. אתה פצוע?', 'לא, אבל מישהו נפצע.', 'אתה צריך אמבולנס או משטרה?', 'תזמינו אמבולנס, בבקשה.', 'אמבולנס בדרך. איפה אתה?', 'אני בתחנת הרכבת.', 'טוב. תישאר שם, ותישאר עם האדם.', 'בסדר, אני נשאר כאן.', 'העזרה בדרך. אתה עושה הכל נכון.'];
/** Grammar the mission must never show (EN / HE). */
const GRAMMAR = /grammar|tense|pronoun|reflexive|\bmodal|imperative|conjugat|adjective|agreement|\bverbs?\b|\bnoun\b|continuous|future form|דקדוק|זמן הווה|זמן עתיד|כינוי|מודאלי|ציווי|נטייה|הטיה|פועל|שם עצם|שם תואר/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות/i;
/** Emergency vocabulary this mission must never add — no first-aid course, no injury list, no hospital. */
const EMERGENCY_DECK = /\b(fire|bleed\w*|unconscious|accident|cpr|breath\w*|injur\w*|hospital|doctor|first aid|wound|broken|blood|fuego|incendio|sangr\w*|inconsciente|accidente|respir\w*|hospital|médico|herida|primeros auxilios|feu|incendie|saign\w*|inconscient|accident|respir\w*|hôpital|médecin|blessure|premiers secours)\b/i;
/** First-aid instructions the dispatcher never gives — "stay there" and "stay with the person" are all. */
const FIRST_AID = /don[’']?t move|move (him|her|them)|check (his|her|their) breathing|\bcpr\b|stop the bleeding|give (him|her|them) (water|medicine)|drink water|lie down|call a doctor|press on|ne (le|la) bougez|no (lo|la) mueva|tumb\w+|allong\w+|massage cardiaque|masaje cardiaco|לא להזיז|הנשמה|עיסוי לב|לשכב/i;

/* ── what each step shows ─────────────────────────────────────────────────────────────────────── */

const boardText = (s: BootcampStep): string[] => {
  const t = s.kind === 'prime' ? s.intro : s.kind === 'receipt' ? s.text : 'label' in s ? s.label : undefined;
  return t ? [t.he ?? '', t.en ?? ''] : [];
};
/** Every 🚨 EMERGENCY CALL board the learner sees, in order: [step, what-you-said rows, what-the-dispatcher-said rows] (EN). */
const boards = (d: BootcampDayContent): [number, string[], string[]][] => d.steps.flatMap((s, i) => {
  const t = boardText(s)[1] ?? '';
  if (!t.startsWith(`${BOARD_TITLE[1]} ¦ `)) return [];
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
/** The secondary line is SUPPORTED, not drilled: a card before the call with its meaning, and chosen once in the call. */
const supported = (d: BootcampDayContent, chunk: string): boolean => {
  const list = encounters(d, chunk);
  return list.some((e) => e.kind === 'meaning' && e.step - 1 < dialogueAt(d)) && list.some((e) => e.kind === 'retrieval' && e.how === 'chosen in the conversation');
};
/** How a chunk is really accounted for, computed — never taken from the table it is compared with. */
const classify = (lang: CoverageLang, id: string): M27Class | 'UNACCOUNTED' => {
  const c = M27_CONCEPTS.find((x) => x.id === id)!;
  const chunk = c.chunk[lang];
  if (M27_CONTEXT_ONLY.includes(id)) return 'context';
  if (prior(lang).knowsChunk(chunk)) return 'prior'; // as a chunk
  const row = coverageOf(day(lang), lang, M27_CONCEPTS).find((r) => r.id === id)!;
  if (row.covered) return c.role === 'say' ? 'taught' : 'comprehension';
  if (M27_SECONDARY.includes(id) && supported(day(lang), chunk)) return 'taught';
  if (senseWords(chunk, lang).every((w) => prior(lang).words.has(w))) return 'prior'; // word by word, each in its own sense
  return 'UNACCOUNTED';
};

/* ── 1–7: the dialogue is locked, and Mission 27 is in its place ─────────────────────────────── */

describe('the dialogue is locked, and Mission 27 is in its place (1–7, 66–67)', () => {
  const N = { en: 1, es: 2, fr: 3 } as const;
  for (const lang of LANGS) {
    it(`${N[lang]}. ${lang}: the brief's canonical dialogue, word for word — EXACT`, () => {
      expect(script(lang)).toEqual(LOCKED[lang]);
    });
  }
  it('4. the Hebrew support is the brief\'s, line by line — in every language; Spanish and French carry the English line as their gloss', () => {
    for (const lang of LANGS) expect(cinematicTranscript(day(lang).dialogues['emergency']!).map((l) => l.he), lang).toEqual(HEBREW);
    for (const lang of ['es', 'fr'] as const) expect(cinematicTranscript(day(lang).dialogues['emergency']!).map((l) => l.tr?.en), lang).toEqual(LOCKED.en.map((l) => l.slice(5)));
  });
  it('5. Mission 27 is "Emergency", twenty-seventh on the journey (registry key 26), between Pharmacy & Health and No Subtitles', () => {
    expect(BOOTCAMP_PLAN[26]!.id).toBe('emergency');
    expect(BOOTCAMP_PLAN[26]!.day).toBe(26);
    expect(missionNumber(26)).toBe(27);
    expect([BOOTCAMP_PLAN[25]!.id, BOOTCAMP_PLAN[27]!.id]).toEqual(['pharmacy-health', 'no-subtitles']);
  });
  it('6. a normal mission, not a checkpoint: numbered, teaching, one conversation — no adaptive checkpoint step', () => {
    expect(BOOTCAMP_PLAN[26]!.checkpoint).toBeUndefined();
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.title.en).toBe('Emergency');
      expect((d.steps[0] as Extract<BootcampStep, { kind: 'talk' }>).title.en).toBe('Mission 27: Emergency');
      expect(d.steps.some((s) => s.kind === 'checkpoint' || s.kind === 'cityCheckpoint'), lang).toBe(false);
      expect(Object.keys(d.dialogues), lang).toEqual(['emergency']);
      expect(stepsOf(d, 'prime').length, lang).toBeGreaterThan(0);
    }
  });
  it('the learner turns are the canonical ones, and every turn is a real decision: one wrong line, asked again slowly, then the same choice — no help tool', () => {
    for (const lang of LANGS) {
      const nodes = day(lang).dialogues['emergency']!.nodes;
      for (const n of nodes.filter((x) => x.who === 'you')) {
        expect(n.choices!.filter((c) => c.correct), `${lang} ${n.id}`).toHaveLength(1);
        const wrong = n.choices!.filter((c) => !c.correct);
        expect(wrong, `${lang} ${n.id}`).toHaveLength(1);
        const again = nodes.find((x) => x.id === wrong[0]!.next)!;
        expect([again.who, again.slow, again.next], `${lang} ${n.id}`).toEqual(['npc', true, n.id]);
      }
      expect(JSON.stringify(nodes).match(/recovery\.[a-z-]+/g) ?? [], lang).toEqual([]);
    }
  });
  it('66. Missions 01–26 are byte-for-byte unchanged by this pass (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 26)).toEqual({ en: '5b10432c', es: '7f490920', fr: '784dd378' });
  });
  it('67. Mission 30 is byte-for-byte unchanged by this pass (re-pinned after Mission 30\'s own pass; Missions 28–30 have their own passes since: mission28.test.ts … mission30.test.ts) — none of Missions 28–30 uses a Mission 27 sentence', () => {
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 30 re-pinned after its own pass (mission30.test.ts).
    for (const lang of LANGS) for (let n = 28; n <= 30; n++) expect(JSON.stringify(day(lang, n)), `${lang} M${n}`).not.toMatch(/phrase\.emerg\.|reply\.emerg\./);
  });
});

/* ── PRIOR LEARNING — verified per language, not assumed ─────────────────────────────────────── */

describe('PRIOR LEARNING — verified per language, not assumed (learnedBefore(lang, 27))', () => {
  const known = (lang: CoverageLang, c: string): boolean => (c.includes('#') ? prior(lang).words.has(c) : plain(c).trim().includes(' ') ? prior(lang).knowsChunk(c) : prior(lang).words.has(plain(c).trim()));
  /** The brief's audit list — a chunk per language, and what it really is before Mission 27. */
  const AUDIT: Record<CoverageLang, Record<string, string>> = {
    en: { emergency: 'emergency', "what's wrong": "what's wrong", need: 'need', help: 'help', 'I need help': 'I need help', stay: 'stay#remain', 'stay calm': 'stay calm', hurt: 'hurt', 'are you hurt': 'are you hurt', someone: 'someone', 'someone is hurt': 'someone is hurt', ambulance: 'ambulance', police: 'police', 'need an ambulance': 'need an ambulance', call: 'call', 'call an ambulance': 'call an ambulance', please: 'please', 'on the way': 'on the way', 'where are you': 'where are you', "I'm at": "I'm at", 'train station': 'train station', 'stay there': 'stay there', 'stay with': 'stay with', person: 'person', "I'll stay here": "I'll stay here", 'doing everything right': 'doing everything right' },
    es: { emergency: 'emergencias', "what's wrong": 'qué ocurre', need: 'necesito', help: 'ayuda', 'I need help': 'necesito ayuda', stay: 'quédese#stay', 'stay calm': 'mantenga la calma', hurt: 'herido', 'are you hurt': 'está herido', someone: 'alguien', 'someone is hurt': 'hay alguien herido', ambulance: 'ambulancia', police: 'policía', 'need an ambulance': 'necesita una ambulancia', call: 'llame', 'call an ambulance': 'llame a una ambulancia', please: 'por favor', 'on the way': 'va en camino', 'where are you': 'dónde está', "I'm at": 'estoy en', 'train station': 'estación de tren', 'stay there': 'quédese ahí', 'stay with': 'quédese con', person: 'persona', "I'll stay here": 'me quedo aquí', 'doing everything right': 'lo está haciendo todo bien' },
    fr: { emergency: 'services d’urgence', "what's wrong": 'qu’est-ce qui se passe', need: 'besoin', help: 'd’aide', 'I need help': 'j’ai besoin d’aide', stay: 'restez#remain', 'stay calm': 'restez calme', hurt: 'blessé', 'are you hurt': 'vous êtes blessé', someone: 'quelqu’un', 'someone is hurt': 'quelqu’un est blessé', ambulance: 'ambulance', police: 'police', 'need an ambulance': 'besoin d’une ambulance', call: 'appelez#summon', 'call an ambulance': 'appelez une ambulance', please: 's’il vous plaît', 'on the way': 'arrive', 'where are you': 'où êtes-vous', "I'm at": 'je suis à', 'train station': 'la gare', 'stay there': 'restez là', 'stay with': 'restez avec', person: 'personne', "I'll stay here": 'je reste ici', 'doing everything right': 'vous faites tout ce qu’il faut' },
  };
  /** What is VERIFIED PRIOR before Mission 27, per language (as a chunk, or a single word in its own sense). */
  const VERIFIED: Record<CoverageLang, string[]> = {
    en: ['help', 'need', 'please', 'police', 'someone', 'where are you'],
    es: ['help', 'need', 'please', 'police', 'someone', 'where are you'],
    fr: ['help', 'need', 'on the way', 'please', 'police', 'someone', 'train station'],
  };
  /** Verified prior WORD BY WORD (never as a chunk): no card, every word in its own sense. */
  const WORD_PRIOR: Record<CoverageLang, string[]> = { en: [], es: [], fr: ['where are you'] };
  /** New, and context only by design — never on a card, never tested. */
  const CONTEXT = ['stay calm', 'on the way', 'doing everything right'];
  for (const lang of LANGS) it(`${lang}: every audited item classified — VERIFIED PRIOR, NEW (on a card, here) or CONTEXT ONLY (stay calm · on the way · doing everything right)`, () => {
    const verified = Object.entries(AUDIT[lang]).filter(([, c]) => known(lang, c)).map(([k]) => k).sort();
    expect(verified).toEqual([...VERIFIED[lang]].sort());
    for (const k of Object.keys(AUDIT[lang]).filter((x) => !verified.includes(x) && !CONTEXT.includes(x))) {
      const c = AUDIT[lang][k]!.split('#')[0]!;
      if (WORD_PRIOR[lang].includes(k)) {
        expect(senseWords(c, lang).every((w) => prior(lang).words.has(w)), `${lang} ${k}`).toBe(true);
        expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, c)), `${lang} ${k}`).toBe(false);
      } else expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, c)), `${lang} ${k}`).toBe(true);
    }
    for (const k of CONTEXT.filter((x) => !verified.includes(x))) expect(cardsOf(day(lang)).some((w) => hasChunk(w.text, AUDIT[lang][k]!)), `${lang} ${k}`).toBe(false);
  });
  it('8. "I NEED HELP" PRIOR AUDIT — every word is verified prior in every language ("Can you help me?", "I need…", FR "besoin d’aide"), but the LINE never was: one whole-line card, no word card', () => {
    for (const lang of LANGS) {
      const line = at(Y_HELP, lang);
      expect(senseWords(line, lang).every((w) => prior(lang).words.has(w)), lang).toBe(true);
      expect(prior(lang).knowsChunk(line), lang).toBe(false);
      expect(cardsOf(day(lang)).filter((w) => hasChunk(w.text, line)).map((w) => w.key), lang).toEqual(['emerg.line.need-help']);
      expect(cardsOf(day(lang)).find((w) => w.key === 'emerg.line.need-help')!.text, lang).toBe(line);
    }
  });
  it('9. "SOMEONE IS HURT" is taught as a whole chunk — the canonical "No, but someone is hurt." on one card; "someone" is prior, "hurt" is new in every language; the reusable tool is "Someone is hurt."', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(prior(lang).words.has({ en: 'someone', es: 'alguien', fr: 'quelqu\'un' }[lang]), lang).toBe(true);
      expect(prior(lang).words.has({ en: 'hurt', es: 'herido', fr: 'blessé' }[lang]), lang).toBe(false);
      expect(cardsOf(d).find((w) => w.key === 'emerg.line.someone-hurt')!.text, lang).toBe(at(Y_HURT_SAID, lang));
      expect(text(d, `${lang}.${HURT}`), lang).toBe(at(Y_HURT, lang));
      expect(hasChunk(at(Y_HURT_SAID, lang), at(Y_HURT, lang)), lang).toBe(true);
      expect(cardsOf(d).filter((w) => auditWords(w.text).length === 1), lang).toHaveLength(0);
    }
  });
  it('10. "PLEASE CALL AN AMBULANCE" is taught as a whole chunk — one card; no "call", "ambulance" or "please" card', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).filter((w) => /ambulanc/i.test(w.text) && w.key !== 'emerg.line.which-service').map((w) => w.text), lang).toEqual([at(Y_AMBULANCE, lang)]);
      for (const w of cardsOf(d)) expect(auditWords(w.text).length, `${lang} ${w.key}`).toBeGreaterThan(1);
      expect(prior(lang).words.has({ en: 'ambulance', es: 'ambulancia', fr: 'ambulance' }[lang]), lang).toBe(false);
      expect(after(lang).words.has({ en: 'ambulance', es: 'ambulancia', fr: 'ambulance' }[lang]), lang).toBe(true);
    }
  });
  it('11. LOCATION PRIOR AUDIT — "I\'m at the train station.": ES / FR every word verified prior (FR "la gare" as a chunk); EN "train" is NEW — so one whole-line card (the same journey in every language), no transport lesson', () => {
    expect(senseWords(at(Y_STATION, 'en'), 'en').filter((w) => !prior('en').words.has(w))).toEqual(['train']);
    for (const lang of ['es', 'fr'] as const) expect(senseWords(at(Y_STATION, lang), lang).every((w) => prior(lang).words.has(w)), lang).toBe(true);
    expect(prior('fr').knowsChunk('la gare')).toBe(true);
    for (const lang of LANGS) {
      const d = day(lang);
      expect(prior(lang).knowsChunk(at(Y_STATION, lang)), lang).toBe(false);
      expect(cardsOf(d).filter((w) => hasChunk(w.text, at(Y_STATION, lang))).map((w) => w.key), lang).toEqual(['emerg.line.station']);
      expect(cardsOf(d).find((w) => w.key === 'emerg.line.station')!.meaning.en, lang).not.toMatch(/train =|station =|transport/i);
    }
    // without the card the English audit fails on "train" — and on nothing else
    const misses = unpreparedWords(withoutCard(day('en'), 'emerg.line.station'), prior('en').words, 'en');
    expect(misses.length).toBeGreaterThan(0);
    for (const m of misses) expect(m).toContain('“train”');
  });
  it('12. "OKAY, I\'LL STAY HERE." SUPPORT AUDIT — secondary: not safe as is (EN "stay" is new in this sense; ES "quedo", FR "reste" (I stay) are new) → ONE card before the call, said once in it; never a drill, never in No Help', () => {
    expect(senseWords(at(Y_STAY, 'en'), 'en').filter((w) => !prior('en').words.has(w))).toEqual(['stay#remain']);
    expect(senseWords(at(Y_STAY, 'es'), 'es').filter((w) => !prior('es').words.has(w))).toEqual(['quedo']);
    expect(senseWords(at(Y_STAY, 'fr'), 'fr').filter((w) => !prior('fr').words.has(w))).toEqual(['reste#stay']);
    expect(SECONDARY).toBe(STAY);
    for (const lang of LANGS) {
      const d = day(lang);
      expect(primeAt(d, 'emerg.line.stay-here'), lang).toBeGreaterThan(0);
      expect(primeAt(d, 'emerg.line.stay-here'), lang).toBeLessThan(dialogueAt(d));
      for (const [, r] of quickRounds(d)) expect(accepted(r), lang).not.toBe(STAY);
      expect(script(lang)[9], lang).toBe(`YOU: ${at(Y_STAY, lang)}`);
      expect(supported(d, at(Y_STAY, lang)), lang).toBe(true);
    }
    for (const lang of LANGS) expect(stepsOf(day(lang), 'prime').find((p) => p.words.some((w) => w.key === 'emerg.line.stay-here'))!.words.map((w) => w.key), lang).toEqual(['emerg.line.stay-there', 'emerg.line.stay-here']); // on the instruction's screen — no screen of its own
  });
  it('13. HURT = PHYSICALLY INJURED — no sense registered, because no data is ambiguous: "hurt" / "herido" / "blessé" appear in no other live mission, and none is prior; the card says what it means (not me — someone else)', () => {
    for (const lang of LANGS) {
      const form = { en: 'hurt', es: 'herido', fr: 'blessé' }[lang];
      expect(WORD_SENSES[lang]?.[form], lang).toBeUndefined();
      expect(prior(lang).words.has(form), lang).toBe(false);
      for (let n = 1; n <= 30; n++) if (n !== 27) expect(speakable(day(lang, n)).some((t) => auditWords(t).includes(form)), `${lang} M${n}`).toBe(false);
      expect(cardsOf(day(lang)).find((w) => w.key === 'emerg.line.someone-hurt')!.meaning.en, lang).toMatch(/not me — someone else/);
    }
  });
  it('14. CALL AN AMBULANCE = SUMMON one — taught as the whole chunk: EN "call" and ES "llame" are new (no sense to register); FR "appelez" was prior ONLY as "Comment vous appelez-vous ?" (your name) — registered, and never satisfies "Appelez une ambulance"', () => {
    expect(prior('en').words.has('call')).toBe(false);
    expect(WORD_SENSES.en!.call).toBeUndefined();
    expect(prior('es').words.has('llame')).toBe(false);
    expect(WORD_SENSES.fr!.appelez!.map((s) => s.sense)).toEqual(['name', 'summon']);
    expect(senseOf('Comment vous appelez-vous ?', 'appelez', 'fr')).toBe('name');
    expect(senseWords(at(Y_AMBULANCE, 'fr'), 'fr')).toContain('appelez#summon');
    expect(prior('fr').words.has('appelez#name')).toBe(true);
    expect(prior('fr').words.has('appelez#summon')).toBe(false);
    expect(after('fr').words.has('appelez#summon')).toBe(true);
    for (const lang of LANGS) {
      expect(cardsOf(day(lang)).find((w) => w.key === 'emerg.line.call-ambulance')!.meaning.en, lang).toMatch(/someone is hurt → an ambulance/);
      expect(prior(lang).knowsChunk(at(Y_AMBULANCE, lang)), lang).toBe(false);
    }
    // with no sense model, the French name question would make "appelez" look prepared
    const d = withoutCard(day('fr'), 'emerg.line.call-ambulance');
    expect(unpreparedWords(d, prior('fr').words, 'fr').join(' ')).toMatch(/“appelez” \(summon\)/);
  });
  it('15. STAY is not inherited from another meaning — EN "Enjoy your stay!" (the visit) and "Where did you stay?" (where you slept), FR "Vous restez combien de temps ?" and "le reste", ES "Quédese con el cambio." (keep the change) never satisfy "stay there" / "I\'ll stay here"; "stayed" is another form', () => {
    expect(WORD_SENSES.en!.stay!.map((s) => s.sense)).toEqual(['visit', 'lodge', 'remain']);
    expect(WORD_SENSES.fr!.restez!.map((s) => s.sense)).toEqual(['how-long', 'remain']);
    expect(WORD_SENSES.fr!.reste!.map((s) => s.sense)).toEqual(['the-rest', 'stay']);
    expect(WORD_SENSES.es!.quédese!.map((s) => s.sense)).toEqual(['keep', 'stay']);
    expect(senseOf('Enjoy your stay!', 'stay', 'en')).toBe('visit');
    expect(senseOf('Where did you stay?', 'stay', 'en')).toBe('lodge');
    expect(senseOf(at(N_STAY, 'en'), 'stay', 'en')).toBe('remain');
    expect(senseOf('Quédese con el cambio.', 'quédese', 'es')).toBe('keep');
    expect(senseOf(at(N_STAY, 'es'), 'quédese', 'es')).toBe('stay');
    expect(senseOf('Tout le reste va bien ?', 'reste', 'fr')).toBe('the-rest');
    expect(senseOf('Très bien. Vous restez combien de temps ?', 'restez', 'fr')).toBe('how-long');
    expect([...prior('en').words].filter((w) => w.startsWith('stay#')).sort()).toEqual(['stay#lodge', 'stay#visit']);
    expect(prior('en').words.has('stayed')).toBe(true); // "I stayed in a hostel." (Mission 20) — another form, never "stay"
    expect(prior('es').words.has('quédese#keep') && !prior('es').words.has('quédese#stay')).toBe(true);
    expect(prior('fr').words.has('restez#how-long') && !prior('fr').words.has('restez#remain')).toBe(true);
    expect(prior('fr').words.has('reste#the-rest') && !prior('fr').words.has('reste#stay')).toBe(true);
    // with no sense model, "stay" would look prepared by "Enjoy your stay!" — the card would seem unnecessary
    const d = withoutCard(day('en'), 'emerg.line.stay-there', 'emerg.line.stay-here');
    expect(unpreparedWords(d, prior('en').words, 'en').join(' ')).toMatch(/“stay” \(remain\)/);
    const bare = learnedBefore('en', 27, missionContent, {});
    expect(unpreparedWords(d, bare.words, 'en', {}).join(' ')).not.toMatch(/“stay”/);
  });
  it('16. HELP does not create false prior: "help" (Can you help me? · How can I help you?) is one meaning — no sense registered; it prepares the words of "I need help." but never the line, and "Help is on the way." is not learned after Mission 27', () => {
    for (const lang of LANGS) expect(WORD_SENSES[lang]?.[{ en: 'help', es: 'ayuda', fr: 'aide' }[lang]], lang).toBeUndefined();
    expect(prior('en').knowsChunk('How can I help you?')).toBe(true);
    for (const lang of LANGS) {
      expect(prior(lang).knowsChunk(at(Y_HELP, lang)), lang).toBe(false);
      expect(after(lang).knowsChunk(at(Y_HELP, lang)), lang).toBe(true);
      const onWay = M27_CONCEPTS.find((c) => c.id === 'help-on-the-way')!.chunk[lang];
      expect(after(lang).knowsChunk(onWay), lang).toBe(false);
      expect(checkpointTransfer(onWay, after(lang)).how, lang).toBe('unknown');
    }
  });
  it('the senses registered by this pass are minimal — EN stay, ES quédese, FR restez / reste / appelez — and every one is a form the curriculum really uses in two meanings', () => {
    expect(Object.keys(WORD_SENSES.en!).slice(6)).toEqual(['stay']);
    expect(Object.keys(WORD_SENSES.es!).slice(2)).toEqual(['quédese']);
    expect(Object.keys(WORD_SENSES.fr!).slice(3)).toEqual(['restez', 'reste', 'appelez']);
    for (const lang of LANGS) for (const forms of Object.values(WORD_SENSES[lang] ?? {})) for (const s of forms) if (s.unless) expect(lang).toBe('fr');
    for (const [lang, form] of [['en', 'stay'], ['es', 'quédese'], ['fr', 'restez'], ['fr', 'reste'], ['fr', 'appelez']] as const) {
      const used = new Set<string>();
      for (let n = 1; n <= 30; n++) for (const t of [...speakable(day(lang, n)), ...day(lang, n).items.map((i) => i.text)]) if (auditWords(t).includes(form)) used.add(senseOf(t, form, lang)!);
      expect(used.size, `${lang} ${form}`).toBeGreaterThanOrEqual(2);
      expect(used.has('?'), `${lang} ${form}`).toBe(false);
    }
  });
  it('43. STRICT TEACH-BEFORE-TEST — every tested word (prompts, options, taps\' audio — wrong options included) taught earlier here or verifiably prior, in every language; the one chunk tested before a card is French "Où êtes-vous ?", verified prior WORD BY WORD', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(unpreparedWords(d, prior(lang).words, lang), lang).toEqual([]);
      const chunks = unpreparedChunks(d, lang, M27_CONCEPTS.filter((c) => !prior(lang).knowsChunk(c.chunk[lang])));
      expect(chunks.map((x) => x.split(': ')[1]!.split(' in ')[0]), lang).toEqual(lang === 'fr' ? ['where-are-you'] : []);
      for (const w of senseWords(at(N_WHERE, lang), lang)) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
    }
  });
  it('every card is necessary — without it, either the strict audit fails or the line it teaches loses its coverage (no card is decoration)', () => {
    const TEACHES: Record<string, string> = {
      'emerg.line.services': 'services-whats-wrong', 'emerg.line.need-help': 'need-help', 'emerg.line.are-you-hurt': 'are-you-hurt', 'emerg.line.someone-hurt': 'someone-hurt',
      'emerg.line.which-service': 'ambulance-or-police', 'emerg.line.call-ambulance': 'call-ambulance', 'emerg.line.station': 'train-station', 'emerg.line.stay-there': 'stay-there', 'emerg.line.stay-here': 'stay-here',
    };
    for (const lang of LANGS) {
      expect(cardsOf(day(lang)).map((w) => w.key).sort(), lang).toEqual(Object.keys(TEACHES).sort());
      for (const [key, id] of Object.entries(TEACHES)) {
        const d = withoutCard(day(lang), key);
        const chunk = M27_CONCEPTS.find((c) => c.id === id)!.chunk[lang];
        const fails = unpreparedWords(d, prior(lang).words, lang).length > 0;
        const lost = M27_SECONDARY.includes(id) ? !supported(d, chunk) : !coverageOf(d, lang, M27_CONCEPTS).find((r) => r.id === id)!.covered;
        expect(fails || lost, `${lang} ${key}`).toBe(true);
      }
    }
  });
  it('44. optional content never creates false prior: the wrong options (the miss branches, the other service, the holiday line) teach nothing — learnedBefore(lang, 28) is the same without them', () => {
    for (const lang of LANGS) {
      const noWrong = (l: CoverageLang, n: number): BootcampDayContent => {
        const d = missionContent(l, n);
        if (n !== 27) return d;
        return {
          ...d,
          steps: d.steps.map((s) => (s.kind === 'quickReply' ? { ...s, rounds: s.rounds.map((r) => ({ ...r, options: r.options.filter((o) => o.correct) })) } : s)),
          dialogues: Object.fromEntries(Object.entries(d.dialogues).map(([id, t]) => [id, { ...t, nodes: t.nodes.map((x) => ({ ...x, choices: x.choices?.filter((c) => c.correct) })) }])),
        };
      };
      const a = after(lang);
      const b = learnedBefore(lang, 28, noWrong);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
      expect(a.knowsChunk(at(['Call the police!', 'Appelez la police !', '¡Llame a la policía!', ''], lang)), lang).toBe(false);
    }
  });
  it('45. the slow re-asks (a miss) never create prior: learnedBefore(lang, 28) is the same without them', () => {
    for (const lang of LANGS) {
      const noSlow = (l: CoverageLang, n: number): BootcampDayContent => {
        const d = missionContent(l, n);
        if (n !== 27) return d;
        return { ...d, dialogues: Object.fromEntries(Object.entries(d.dialogues).map(([id, t]) => [id, { ...t, nodes: t.nodes.filter((x) => !x.slow).map((x) => ({ ...x, choices: x.choices?.filter((c) => c.correct) })) }])) };
      };
      const a = after(lang);
      const b = learnedBefore(lang, 28, noSlow);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
    }
  });
  it('46. the final (transfer) never creates prior: without it, learnedBefore(lang, 28) is the same — and none of its other-emergency lines is a learned chunk', () => {
    for (const lang of LANGS) {
      const noFinal = (l: CoverageLang, n: number): BootcampDayContent => { const d = missionContent(l, n); return n === 27 ? { ...d, steps: d.steps.slice(0, videoAt(d) + 1) } : d; };
      const a = after(lang);
      const b = learnedBefore(lang, 28, noFinal);
      expect([...a.words].sort(), lang).toEqual([...b.words].sort());
      expect(a.concepts, lang).toEqual(b.concepts);
      for (const line of [F_HELP, F_WRONG, F_WHICH, F_WHERE, F_BEACH, F_STAY]) if (!prior(lang).knowsChunk(at(line, lang))) expect(a.knowsChunk(at(line, lang)), `${lang} ${at(line, lang)}`).toBe(false);
      expect(day(lang).steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
    }
  });
  it('47. CONTEXT-ONLY lines never become prior: "Okay, stay calm.", "An ambulance is on the way.", "Help is on the way.", "You\'re doing everything right." — and what Mission 27 does add is exactly its own new words', () => {
    for (const lang of LANGS) {
      const a = after(lang);
      for (const id of M27_CONTEXT_ONLY) {
        const chunk = M27_CONCEPTS.find((c) => c.id === id)!.chunk[lang];
        expect(a.knowsChunk(chunk), `${lang} ${id}`).toBe(false);
        expect(a.concepts.some((c) => c.mission === 27 && c.chunk === chunk), `${lang} ${id}`).toBe(false);
        // nothing of these lines is newly transferable — except two French lines whose words are now all met elsewhere, each
        // in its own line: "Une ambulance arrive." ("ambulance" on its card, "arrive" before) and "D'accord, restez calme."
        // ("restez" on the instruction's card, "calme" — Mission 22's quiet room). Still never a learned chunk.
        if (!(lang === 'fr' && (id === 'on-the-way' || id === 'stay-calm'))) expect(checkpointTransfer(chunk, a).how, `${lang} ${id}`).toBe(checkpointTransfer(chunk, prior(lang)).how);
      }
      expect([...a.words].filter((w) => !prior(lang).words.has(w)).sort(), lang).toEqual(({
        en: ['ambulance', 'call', 'emergency', 'hurt', 'person', 'services', 'stay#remain', 'train', 'wrong'],
        es: ['ambulancia', 'emergencias', 'herido', 'llame', 'ocurre', 'persona', 'quedo', 'quédese#stay'],
        fr: ['ambulance', 'appelez#summon', 'blessé', 'd\'urgence', 'personne', 'reste#stay', 'restez#remain', 'services'],
      } as const)[lang].slice().sort());
      for (const w of ({ en: ['way', 'calm', 'doing'], es: ['camino', 'mantenga', 'calma', 'haciendo'], fr: ['secours', 'faut'] } as const)[lang]) expect(a.words.has(w) === prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
      expect(a.words.has({ en: 'way', es: 'camino', fr: 'secours' }[lang]), lang).toBe(false);
    }
  });
});

/* ── production — four lines, said whole ─────────────────────────────────────────────────────── */

describe('production — four lines, said whole (7, 72)', () => {
  it('7. the core production stays minimal: four lines — I need help. · (No, but) someone is hurt. · Please call an ambulance. · I\'m at the train station. — and one supported line', () => {
    expect([...TOOLS]).toEqual(['phrase.emerg.need-help', 'phrase.emerg.someone-hurt', 'phrase.emerg.call-ambulance', 'phrase.emerg.im-at-station']);
    expect(M27_CONCEPTS.filter((c) => c.role === 'say').map((c) => c.id)).toEqual(['need-help', 'someone-hurt', 'call-ambulance', 'train-station', 'stay-here']);
    expect([...M27_SECONDARY]).toEqual(['stay-here']);
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.items.filter((i) => strip(i.id).startsWith('phrase.emerg.')).map((i) => strip(i.id)).sort(), lang).toEqual([...TOOLS, STAY, POLICE].sort());
      expect(TOOLS.map((id) => text(d, `${lang}.${id}`)), lang).toEqual([Y_HELP, Y_HURT, Y_AMBULANCE, Y_STATION].map((x) => at(x, lang)));
      expect(TOOLS.map((id) => at(SAID[id]!, lang)), lang).toEqual([Y_HELP, Y_HURT_SAID, Y_AMBULANCE, Y_STATION].map((x) => at(x, lang)));
    }
  });
  it('each line is taught WHOLE on a card (with its meaning) before it is first retrieved, then retrieved in teaching, No Help and the final — never word by word, never built', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const rounds = quickRounds(d);
      for (const id of TOOLS) {
        const first = rounds.find(([, r]) => accepted(r) === id)![0];
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeGreaterThan(0);
        expect(primeAt(d, CARD[id]!), `${lang} ${id}`).toBeLessThan(first);
        expect(cardsOf(d).find((w) => w.key === CARD[id])!.text, `${lang} ${id}`).toBe(at(SAID[id]!, lang));
        expect(new Set(rounds.filter(([, r]) => accepted(r) === id).map(([i]) => phaseOf(d, i))), `${lang} ${id}`).toEqual(new Set(['teaching', 'no help', 'final']));
      }
      for (const w of cardsOf(d)) expect(w.line, `${lang} ${w.key}`).toBe(true);
    }
  });
  it('the dispatcher\'s lines are NEVER a production target: no learner sentence, option or conversation choice says them', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const theirs = [N_SERVICES, N_CALM_HURT, N_WHICH, N_STAY, N_END].map((x) => at(x, lang));
      for (const [, r] of quickRounds(d)) for (const o of r.options) for (const t of theirs) expect(said(d, o), lang).not.toBe(t);
      for (const n of d.dialogues['emergency']!.nodes) for (const c of n.choices ?? []) expect(c.en, lang).not.toMatch(/stay there|restez là|quédese ahí|stay calm|restez calme|mantenga/i);
    }
  });
  it('72. the dialogue and the coverage tell production, comprehension and context apart: the learner\'s choices are the four lines, the supported line, the other service and a verified-prior line; every other line is the dispatcher\'s', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const choices = new Set(d.dialogues['emergency']!.nodes.flatMap((n) => (n.choices ?? []).map((c) => strip(c.itemId))));
      expect([...choices].sort(), lang).toEqual([...TOOLS, STAY, POLICE, HOLIDAY].sort());
      expect(d.items.map((i) => strip(i.id)).sort(), lang).toEqual([...TOOLS, STAY, POLICE, HOLIDAY, 'reply.emerg.services', 'reply.emerg.whats-wrong', 'reply.emerg.are-you-hurt', 'reply.emerg.ambulance-or-police', 'reply.emerg.where-you'].sort());
    }
    expect(Object.entries(M27_CLASS).filter(([, c]) => c === 'taught').map(([id]) => id)).toEqual(M27_CONCEPTS.filter((c) => c.role === 'say').map((c) => c.id));
    expect(Object.entries(M27_CLASS).filter(([, c]) => c === 'context').map(([id]) => id).sort()).toEqual([...M27_CONTEXT_ONLY].sort());
    expect(Object.entries(M27_CLASS).filter(([, c]) => c === 'comprehension').map(([id]) => id)).toEqual(['services-whats-wrong', 'are-you-hurt', 'ambulance-or-police', 'stay-there']);
    expect(Object.entries(M27_CLASS).filter(([, c]) => c === 'prior').map(([id]) => id)).toEqual(['where-are-you']);
  });
  it('"Please call a doctor.", "Where is the hospital?" and the dispatcher\'s fragments are archived (id and wording kept), none of them back in a mission', () => {
    for (const lang of LANGS) {
      const archived = RETIRED_SENTENCES[lang].filter((r) => r.retiredFrom === 'emergency').map((r) => strip(r.id));
      expect(archived, lang).toEqual(['phrase.emerg.call-doctor', 'phrase.emerg.where-hospital', 'reply.emerg.stay-calm', 'reply.emerg.on-the-way', 'reply.emerg.stay-there']);
      const live = new Set(BOOTCAMP_PLAN.flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items.map((i) => i.id)));
      for (const id of archived) expect(live.has(`${lang}.${id}`), `${lang} ${id}`).toBe(false);
    }
  });
});

/* ── comprehension ───────────────────────────────────────────────────────────────────────────── */

describe('comprehension — who is hurt, which service, where, and the instruction (17–23)', () => {
  it('17. "Are you hurt?" is HIGH-VALUE comprehension: its card, ONE meaning tap (🙋 about YOU ≠ 👤 about someone else), then the answer — covered', () => {
    expect(HURT_TILES.map((t) => [t.id, t.emoji])).toEqual([['you', '🙋'], ['someone-else', '👤']]);
    for (const t of HURT_TILES) expect(`${t.caption!.he} ${t.caption!.en}`).not.toMatch(GRAMMAR);
    for (const lang of LANGS) {
      const d = day(lang);
      const check = d.steps.findIndex(isHurtCheck);
      expect((d.steps[check] as VM).rounds.map((r) => [r.audio.en, r.correct]), lang).toEqual([[at(N_ARE_YOU_HURT, lang), 'you']]);
      expect((d.steps[check] as VM).quiet, lang).toBe(true);
      expect(primeAt(d, 'emerg.line.are-you-hurt'), lang).toBeLessThan(check);
      expect(quickRounds(d).find(([, r]) => accepted(r) === HURT)![0], lang).toBeGreaterThan(check);
      expect(coverageOf(d, lang, M27_CONCEPTS).find((r) => r.id === 'are-you-hurt')!.covered, lang).toBe(true);
    }
  });
  it('18. "Do you need an ambulance or the police?" is a REAL choice and is covered: its card, then the request — the wrong option is the other service ("the police" verified prior, Mission 25)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(prior(lang).knowsChunk({ en: 'the police', es: 'la policía', fr: 'la police' }[lang]), lang).toBe(true);
      const [i, r] = quickRounds(d, 0, dialogueAt(d)).find(([, x]) => accepted(x) === AMBULANCE)!;
      expect(heardIn(d, r), lang).toBe(at(N_WHICH, lang));
      expect(r.options.map((o) => strip(o.itemId)), lang).toEqual([AMBULANCE, POLICE]);
      expect(primeAt(d, 'emerg.line.which-service'), lang).toBeLessThan(i);
      expect(coverageOf(d, lang, M27_CONCEPTS).find((x) => x.id === 'ambulance-or-police')!.covered, lang).toBe(true);
    }
  });
  it('19. "Where are you?" is covered as VERIFIED PRIOR (EN / ES as a chunk, FR word by word) — no card, answered before the call, in No Help and in the final; "on the way" is never part of the question', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).some((w) => hasChunk(w.text, at(N_WHERE, lang))), lang).toBe(false);
      expect(classify(lang, 'where-are-you'), lang).toBe('prior');
      expect(quickRounds(d).filter(([, r]) => heardIn(d, r) === at(N_WHERE, lang)).map(([i]) => phaseOf(d, i)), lang).toEqual(['teaching', 'no help']);
      expect(finalRounds(d).some(([, r]) => heardIn(d, r) === at(F_WHERE, lang)), lang).toBe(true);
    }
    expect(prior('en').knowsChunk('Where are you?') && prior('es').knowsChunk('¿Dónde está?')).toBe(true);
  });
  it('20. the instruction "Good. Stay there, and stay with the person." is HIGH-VALUE comprehension: its card, ONE meaning tap (📍 stay, with the person ≠ 🚶 leave ≠ 📞 hang up and call later) — covered, never produced', () => {
    expect(STAY_TILES.map((t) => [t.id, t.emoji])).toEqual([['stay-with', '📍'], ['leave', '🚶'], ['call-later', '📞']]);
    for (const lang of LANGS) {
      const d = day(lang);
      const checks = d.steps.filter(isStayCheck);
      expect(checks.flatMap((s) => s.rounds.map((r) => [r.audio.en, r.correct])), lang).toEqual([[at(N_STAY, lang), 'stay-with']]);
      expect(primeAt(d, 'emerg.line.stay-there'), lang).toBeLessThan(d.steps.findIndex(isStayCheck));
      expect(coverageOf(d, lang, M27_CONCEPTS).find((r) => r.id === 'stay-there')!.covered, lang).toBe(true);
    }
  });
  it('every tap tile is the same treatment — one emoji and one app-language caption, no picture, no target-language word, no first aid', () => {
    for (const t of [...HURT_TILES, ...STAY_TILES, ...FINAL_STAY_TILES]) {
      expect(t.emoji).toBeTruthy(); expect(t.caption).toBeTruthy(); expect(t.image).toBeUndefined(); expect(t.label).toBeUndefined();
      expect(`${t.caption!.he} ${t.caption!.en}`).not.toMatch(FIRST_AID);
      expect(t.caption!.en).not.toMatch(/ambulance|police|hospital|doctor/i);
    }
  });
  it('21. "An ambulance is on the way." is CONTEXT ONLY: no card, no tap, no round — the question that matters is "Where are you?"; "on the way" is never taught, tested or learned', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const onWay = M27_CONCEPTS.find((c) => c.id === 'on-the-way')!.chunk[lang];
      for (const w of cardsOf(d)) expect(hasChunk(w.text, onWay), lang).toBe(false);
      for (const t of [...quickRounds(d).map(([, r]) => heardIn(d, r)), ...stepsOf(d, 'visualMatch').flatMap((s) => s.rounds.map((r) => r.audio.en))]) expect(hasChunk(t, onWay), lang).toBe(false);
      expect(coverageOf(d, lang, M27_CONCEPTS).find((r) => r.id === 'on-the-way')!.covered, lang).toBe(false);
      expect(script(lang)[6], lang).toBe(`NPC: ${at(N_ON_WAY_WHERE, lang)}`);
      for (const t of [...cardsOf(d).map((w) => w.text), ...quickRounds(d).flatMap(([, r]) => [heardIn(d, r), ...r.options.map((o) => said(d, o))]), ...stepsOf(d, 'visualMatch').flatMap((s) => s.rounds.map((r) => r.audio.en))]) expect(t, lang).not.toMatch(/on the way|en camino|secours/i);
    }
  });
  it('22. "Help is on the way. You\'re doing everything right." is CONTEXT ONLY: the closing line — no card, no drill, never tested, never learned', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const t of [...cardsOf(d).map((w) => w.text), ...quickRounds(d).map(([, r]) => heardIn(d, r)), ...stepsOf(d, 'visualMatch').flatMap((s) => s.rounds.map((r) => r.audio.en))]) {
        expect(hasChunk(t, M27_CONCEPTS.find((c) => c.id === 'help-on-the-way')!.chunk[lang]), lang).toBe(false);
        expect(hasChunk(t, M27_CONCEPTS.find((c) => c.id === 'everything-right')!.chunk[lang]), lang).toBe(false);
      }
      expect(script(lang).at(-1), lang).toBe(`NPC: ${at(N_END, lang)}`);
      for (const id of ['help-on-the-way', 'everything-right']) expect(coverageOf(d, lang, M27_CONCEPTS).find((r) => r.id === id)!.covered, `${lang} ${id}`).toBe(false);
    }
  });
  it('23. "Okay, stay calm." is not over-taught: context only — no card, no tap, no round; the card and the tap are "Are you hurt?" alone', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const calm = M27_CONCEPTS.find((c) => c.id === 'stay-calm')!.chunk[lang];
      for (const t of [...cardsOf(d).map((w) => w.text), ...quickRounds(d).map(([, r]) => heardIn(d, r)), ...stepsOf(d, 'visualMatch').flatMap((s) => s.rounds.map((r) => r.audio.en))]) expect(t, lang).not.toMatch(/calm|calma|calme/i);
      expect(script(lang)[2], lang).toContain(at(N_ARE_YOU_HURT, lang));
      expect(after(lang).knowsChunk(calm), lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(/stay calm|רגוע/i);
    }
  });
});

/* ── 🚨 EMERGENCY CALL — the information gap ─────────────────────────────────────────────────── */

describe('🚨 EMERGENCY CALL — a fact appears only once it is said; the board only moves forward (24–32)', () => {
  it('the opening is two short lines — no phrase list, no explanation page, no fact of the call', () => {
    for (const lang of LANGS) {
      const b = day(lang).steps[0] as Extract<BootcampStep, { kind: 'talk' }>;
      expect(b.body.map((x) => x.en).join('\n')).toBe('🚨 Emergency call.\n🆘 Get help.');
      expect(JSON.stringify([b.body, b.cta]), lang).not.toMatch(/hurt|ambulance|station|stay|police|נפצע|אמבולנס|תחנה|להישאר|משטרה/i);
    }
  });
  it('24. the board starts with every row unknown — five "?"', () => {
    const html = renderToStaticMarkup(createElement(HotelStaySummary, { text: `${BOARD_TITLE[1]} ¦ ${emergencyBoard(EMERGENCY_STAGES.start)[1]} ¦ Go` }));
    expect(html.match(/data-known="false"/g)).toHaveLength(5);
    expect(html).not.toMatch(/data-known="true"/);
    for (const lang of LANGS) expect(boards(day(lang))[0]!.slice(1), lang).toEqual([['🆘 Need → ?', '🤕 Who is hurt → ?', '🚑 Service → ?', '📍 Location → ?'], ['⏳ Next → ?']]);
    expect(splitTimeBoard(`${BOARD_TITLE[1]} ¦ ${emergencyBoard(EMERGENCY_STAGES.start)[1]} ¦ Go`)!.plan!.map((c) => c.day)).toEqual(['🙋 What you said', '🎧 What the dispatcher said']);
    expect(emergencyBoard(EMERGENCY_STAGES.start)[0]).toMatch(/^🙋 מה אמרת: .* ‖ 🎧 מה המוקד אמר: /);
  });
  it('25–29. each row turns only AFTER its line, on the very next board: HELP · SOMEONE ELSE · AMBULANCE · TRAIN STATION after the learner says them · STAY HERE after the dispatcher\'s instruction is understood', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const answeredAt = (id: string): number => quickRounds(d).find(([, r]) => accepted(r) === id)![0];
      const stay = d.steps.findIndex(isStayCheck);
      for (const [row, when] of [['🆘 Need → HELP', answeredAt(HELP)], ['🤕 Who is hurt → SOMEONE ELSE', answeredAt(HURT)], ['🚑 Service → AMBULANCE', answeredAt(AMBULANCE)], ['📍 Location → TRAIN STATION', answeredAt(STATION)], ['⏳ Next → STAY HERE', stay]] as const) {
        expect(firstShown(d, row), `${lang} ${row}`).toBeGreaterThan(when);
        expect(firstShown(d, row), `${lang} ${row}`).toBe(boards(d).find(([k]) => k > when)![0]);
      }
      // 29. the instruction: only after the dispatcher's line is HEARD (its card, then its tap) — never from the learner
      expect(firstShown(d, '⏳ Next → STAY HERE'), lang).toBeGreaterThan(primeAt(d, 'emerg.line.stay-there'));
    }
  });
  it('30. the board never regresses: each row only moves forward, board after board — and it ends ✅ CALL COMPLETE, every row known', () => {
    for (const lang of LANGS) {
      const seq = boards(day(lang)).map(([, a, b]) => [...a, ...b].map((r) => (r.includes('?') ? 0 : 1)));
      for (let k = 1; k < seq.length; k++) seq[k]!.forEach((v, j) => expect(v, `${lang} board ${k} row ${j}`).toBeGreaterThanOrEqual(seq[k - 1]![j]!));
      const [, you, them] = boards(day(lang)).at(-1)!;
      expect([...you, ...them].every((r) => !r.includes('?')), lang).toBe(true);
    }
    expect(CALL_COMPLETE[1]).toBe('🚨 EMERGENCY CALL ¦ 🙋 What you said: 🆘 Need → HELP / 🤕 Who is hurt → SOMEONE ELSE / 🚑 Service → AMBULANCE / 📍 Location → TRAIN STATION ‖ 🎧 What the dispatcher said: ⏳ Next → STAY HERE ¦ ✅ CALL COMPLETE — you asked for help, said someone is hurt, asked for an ambulance, said where you are, and understood that you stay. In another emergency too.');
    expect(renderToStaticMarkup(createElement(HotelStaySummary, { text: CALL_COMPLETE[1] })).match(/data-known="true"/g)).toHaveLength(5);
  });
  it('31. the board state is plain serialisable data (need · injuredPerson · service · location · nextAction), and the board is DRAWN from it — never written apart', () => {
    for (const s of Object.values(EMERGENCY_STAGES) as EmergencyState[]) {
      const back = JSON.parse(JSON.stringify(s)) as EmergencyState;
      expect(back).toEqual(s);
      expect(Object.keys(back)).toEqual(['need', 'injuredPerson', 'service', 'location', 'nextAction']);
      expect(emergencyBoard(back)).toEqual(emergencyBoard(s));
      const [you, them] = splitTimeBoard(`${BOARD_TITLE[1]} ¦ ${emergencyBoard(s)[1]} ¦ x`)!.plan!;
      expect([...you!.rows, ...them!.rows].map((r) => r.known)).toEqual([s.need, s.injuredPerson, s.service, s.location, s.nextAction].map((v) => v !== null));
    }
    expect(EMERGENCY_STAGES.start).toEqual({ need: null, injuredPerson: null, service: null, location: null, nextAction: null });
    expect(EMERGENCY_STAGES.ready).toEqual({ need: 'help', injuredPerson: 'someone-else', service: 'ambulance', location: 'train-station', nextAction: 'stay-here' });
    for (const lang of LANGS) {
      const d = day(lang);
      const drawn = Object.values(EMERGENCY_STAGES).map((s) => emergencyBoard(s)[1]);
      for (const [i] of boards(d)) expect(drawn.some((k) => boardText(d.steps[i]!)[1]!.includes(k)), `${lang} step ${i}`).toBe(true);
      expect(JSON.parse(JSON.stringify(d))).toEqual(d);
    }
  });
  it('32. no future fact leaks: nowhere on screen — not a card, an intro, a label, a tile or the opening — before the line that introduces it (someone else · ambulance · the station · stay)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const leak = (i: number): string => JSON.stringify([boardText(d.steps[i]!), d.steps[i]!.kind === 'talk' ? d.steps[i] : null, d.steps[i]!.kind === 'visualMatch' ? (d.steps[i] as VM).tiles : null, d.steps[i]!.kind === 'quickReply' ? (d.steps[i] as QR).rounds.map((r) => r.situation) : null]);
      for (let i = 0; i < primeAt(d, 'emerg.line.someone-hurt'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/SOMEONE ELSE|מישהו אחר/);
      for (let i = 0; i < primeAt(d, 'emerg.line.call-ambulance'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/AMBULANCE|אמבולנס/);
      for (let i = 0; i < primeAt(d, 'emerg.line.station'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/station|תחנ|🚉/i);
      for (let i = 0; i < primeAt(d, 'emerg.line.stay-there'); i++) expect(leak(i), `${lang} step ${i}`).not.toMatch(/STAY HERE|נשארים|📍 Stay|להישאר/);
      // a dispatcher's question never shows its answer's picture
      for (const key of ['emerg.line.services', 'emerg.line.are-you-hurt', 'emerg.line.which-service']) expect(cardsOf(d).find((w) => w.key === key)!.image, `${lang} ${key}`).toBe(M27_SLOTS['emergency-call'].image);
      expect(cardsOf(d).filter((w) => w.image === M27_SLOTS['train-station'].image).map((w) => w.key)).toEqual(['emerg.line.station']);
    }
  });
});

/* ── NO HELP · the final ─────────────────────────────────────────────────────────────────────── */

describe('NO HELP — exactly four (33–35)', () => {
  it('33–35. straight after the call: one speed run of exactly FOUR — what\'s wrong · are you hurt · ambulance or the police · where are you — the four production lines; never "I\'ll stay here", "on the way", "stay calm" or "everything right"; no board, no meaning', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const nh = noHelp(d);
      expect(d.steps.indexOf(nh), lang).toBe(dialogueAt(d) + 1);
      expect(nh.challenge, lang).toBe(true);
      expect(nh.label, lang).toBeUndefined();
      expect(nh.rounds, lang).toHaveLength(4);
      expect(nh.rounds.map((r) => heardIn(d, r)), lang).toEqual([at(N_WHATS_WRONG, lang), at(N_ARE_YOU_HURT, lang), at(N_WHICH, lang), at(N_WHERE, lang)]);
      expect(nh.rounds.map(accepted), lang).toEqual([...TOOLS]);
      for (const r of nh.rounds) { expect(r.note, lang).toBeUndefined(); for (const o of r.options) expect([...TOOLS, POLICE, HOLIDAY], lang).toContain(strip(o.itemId)); }
      // 35. the secondary line is never in No Help — not as an answer, not as an option
      expect(nh.rounds.flatMap((r) => r.options.map((o) => strip(o.itemId))), lang).not.toContain(STAY);
      expect(JSON.stringify(nh.rounds.flatMap((r) => [heardIn(d, r), ...r.options.map((o) => said(d, o))])), lang).not.toMatch(/stay|on the way|calm|everything right|quedo|quédese|camino|calma|todo bien|reste|restez|secours|calme|tout ce qu/i);
      expect(interactions({ ...d, steps: d.steps.slice(dialogueAt(d) + 1, videoAt(d)) }), lang).toBe(4);
    }
  });
});

describe('THE FINAL — ANOTHER EMERGENCY: transfer, not memory (36–40)', () => {
  it('36–37. after the video: FIVE interactions — ask for help · someone is hurt · an ambulance (the services in the other order) · where you are (another place) · the instruction in other words — with another dispatcher\'s words', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(interactions({ ...d, steps: d.steps.slice(videoAt(d) + 1) }), lang).toBe(5);
      expect(finalSteps(d).map((s) => s.kind), lang).toEqual(['quickReply', 'visualMatch']);
      expect(finalRounds(d).map(([, r]) => heardIn(d, r)), lang).toEqual([at(F_HELP, lang), at(F_WRONG, lang), at(F_WHICH, lang), at(F_WHERE, lang)]);
      expect(finalRounds(d).map(([, r]) => accepted(r)), lang).toEqual([HELP, HURT, AMBULANCE, STATION]);
      expect((d.steps[videoAt(d) + 1] as QR).label, lang).toEqual({ he: ANOTHER_EMERGENCY[0], en: ANOTHER_EMERGENCY[1] });
      // 37. transfer: no prompt of the final is a line of the call; the reusable "Someone is hurt." answers a new question; the place changes
      const canonical = script(lang).map((l) => l.slice(5));
      for (const [, r] of finalRounds(d)) expect(canonical, lang).not.toContain(heardIn(d, r));
      const [, hurt] = finalRounds(d)[1]!;
      expect(said(d, hurt.options.find((o) => o.correct)!), lang).toBe(at(Y_HURT, lang));
      const [, where] = finalRounds(d)[3]!;
      expect(said(d, where.options.find((o) => o.correct)!), lang).toBe(at(F_BEACH, lang));
      expect(at(F_STAY, lang), lang).not.toBe(at(N_STAY, lang));
      expect(FINAL_STAY_TILES.map((t) => [t.id, t.emoji])).not.toEqual(STAY_TILES.map((t) => [t.id, t.emoji]));
    }
  });
  it('38. the final\'s place passes the prior audit in EVERY language — "the beach" (EN beach · ES playa · FR plage); "the hotel" would not (FR "l\'hôtel" was never taught with its article), "the airport" would', () => {
    for (const lang of LANGS) for (const w of senseWords(at(F_BEACH, lang), lang)) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
    expect(prior('fr').words.has('l\'hôtel')).toBe(false);
    for (const [lang, line] of [['en', "I'm at the airport."], ['es', 'Estoy en el aeropuerto.'], ['fr', 'Je suis à l’aéroport.']] as const) for (const w of senseWords(line, lang)) expect(prior(lang).words.has(w), `${lang} ${w}`).toBe(true);
  });
  it('39. no new emergency vocabulary anywhere — no fire, bleeding, unconscious, accident, CPR, breathing, injury, hospital, doctor or first aid; every word of the final is verified prior or this mission\'s own', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const t of speakable(d)) expect(t, lang).not.toMatch(EMERGENCY_DECK);
      const taught = new Set(teachingEncounters(d).flatMap((e) => senseWords(e.text, lang)));
      for (const line of [F_HELP, F_WRONG, F_WHICH, F_WHERE, F_BEACH, F_STAY]) for (const w of senseWords(at(line, lang), lang)) expect(prior(lang).words.has(w) || taught.has(w), `${lang} “${w}” in “${at(line, lang)}”`).toBe(true);
    }
  });
  it('40. the instruction stays COMPREHENSION in the final — one meaning tap ("Please stay there with the person." → stay, with the person), never a line the learner says', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const stay = d.steps.find(isFinalStay)!;
      expect(stay.rounds.map((r) => [r.audio.en, r.correct]), lang).toEqual([[at(F_STAY, lang), 'stay-with']]);
      expect(d.steps.indexOf(stay), lang).toBeGreaterThan(videoAt(d));
      for (const [, r] of finalRounds(d)) for (const o of r.options) expect(said(d, o), lang).not.toBe(at(F_STAY, lang));
    }
  });
});

describe('wrong options — prior or taught, and fair (41–42)', () => {
  it('41. every wrong option anywhere is a line taught (on a card) BEFORE it is offered, or a verified-prior line — never an unknown word', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const [i, r] of quickRounds(d)) for (const o of r.options.filter((x) => !x.correct)) {
        const id = strip(o.itemId);
        expect([...TOOLS, ...OTHER_WRONG], `${lang} step ${i}`).toContain(id);
        if (id === HOLIDAY) expect(prior(lang).knowsChunk(said(d, o)), lang).toBe(true);
        else if (id === POLICE) expect(primeAt(d, 'emerg.line.call-ambulance'), `${lang} step ${i}`).toBeLessThan(i); // "call" — and "the police" is prior
        else if (said(d, o) === at(F_BEACH, lang)) expect(senseWords(said(d, o), lang).every((w) => prior(lang).words.has(w)), lang).toBe(true);
        else expect(primeAt(d, CARD[id]!), `${lang} step ${i} ${id}`).toBeLessThan(i);
      }
      expect(unpreparedWords(d, prior(lang).words, lang), lang).toEqual([]);
    }
  });
  it('42. wrong options are pragmatically fair: never the answer, never a line that would ALSO answer that moment — and "I need help." and "Someone is hurt." are never wrong side by side, nor where either is natural', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      /** The lines that would ALSO be a natural answer to a prompt — never offered as wrong there. */
      const FAIR: Record<string, string[]> = {
        [at(N_SERVICES, lang)]: [HURT, AMBULANCE], [at(N_WHATS_WRONG, lang)]: [HURT, AMBULANCE], [at(F_HELP, lang)]: [HURT, AMBULANCE],
        [at(F_WRONG, lang)]: [HELP, AMBULANCE],
      };
      for (const [i, r] of quickRounds(d)) {
        const wrong = r.options.filter((o) => !o.correct).map((o) => strip(o.itemId));
        expect(wrong, `${lang} step ${i}`).not.toContain(accepted(r));
        expect(new Set(r.options.map((o) => said(d, o))).size, `${lang} step ${i}`).toBe(r.options.length);
        for (const fair of FAIR[heardIn(d, r)] ?? []) expect(wrong, `${lang} step ${i} “${heardIn(d, r)}”`).not.toContain(fair);
        expect(wrong.includes(HELP) && wrong.includes(HURT), `${lang} step ${i}`).toBe(false);
        expect(r.options.length, `${lang} step ${i}`).toBeGreaterThanOrEqual(2);
      }
      for (const n of d.dialogues['emergency']!.nodes.filter((x) => x.who === 'you')) {
        const ok = strip(n.choices!.find((c) => c.correct)!.itemId);
        const miss = strip(n.choices!.find((c) => !c.correct)!.itemId);
        if (ok === HELP) expect([HURT, AMBULANCE], lang).not.toContain(miss);
        if (ok === HURT) expect(miss, lang).not.toBe(HELP);
      }
    }
  });
});

/* ── bloat guards ────────────────────────────────────────────────────────────────────────────── */

describe('bloat guards — one call, not an emergency course (55–65)', () => {
  it('55. INTERACTION BUDGET: 15 meaningful interactions (target 15–16, hard ceiling 18): 6 teaching / comprehension · 4 no help · 5 final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(interactions(d), lang).toBe(15);
      expect(interactions(d), lang).toBeLessThanOrEqual(18);
      expect(interactions({ ...d, steps: d.steps.slice(0, dialogueAt(d)) }), lang).toBe(6);
      expect(stepsOf(d, 'prime').map((p) => p.words.length), lang).toEqual([4, 2, 1, 2]);
      d.steps.forEach((s, i) => { if (s.kind === 'prime') expect(['quickReply', 'visualMatch'], `${lang} step ${i}`).toContain(d.steps[i + 1]!.kind); });
    }
  });
  it('56. a successful run costs at most 55 taps — 47 by this model (one tap per screen, two per answer, two per conversation turn); measured in Chrome: see the release report (≤ 50 preferred)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const turns = cinematicTranscript(d.dialogues['emergency']!).filter((l) => l.who === 'you').length;
      expect(turns, lang).toBe(5);
      const screens = d.steps.filter((s) => s.kind === 'talk' || s.kind === 'prime' || s.kind === 'receipt').length;
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBe(47);
      expect(screens + 2 * interactions(d) + 2 * turns, lang).toBeLessThanOrEqual(55);
      expect(stepsOf(d, 'receipt'), lang).toHaveLength(2); // the board complete before the call, and the result — no other passive card
    }
  });
  it('57. no grammar: no imperative, future, continuous, adjective / verb, pronoun or conjugation rule — anywhere the learner reads', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(appCopy(d), lang).not.toMatch(GRAMMAR);
      expect(stepsOf(d, 'tool').length + stepsOf(d, 'replies').length + stepsOf(d, 'quiz').length + stepsOf(d, 'swipe').length + stepsOf(d, 'matchPairs').length + stepsOf(d, 'ambush').length + stepsOf(d, 'miniMap').length + stepsOf(d, 'swap').length, lang).toBe(0);
    }
  });
  it('58. no sentence builder', () => { for (const lang of LANGS) expect(stepsOf(day(lang), 'sentenceBuilder'), lang).toHaveLength(0); });
  it('59. no vocabulary deck: no emergency, injury, services or location list — no word card, one place in the call and one in the final', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(cardsOf(d).filter((w) => auditWords(w.text).length === 1), lang).toHaveLength(0);
      expect(cardsOf(d), lang).toHaveLength(9);
      for (const t of speakable(d)) expect(t, lang).not.toMatch(/\b(fire ?(brigade|fighters)|firefighters|coast ?guard|pompiers|bomberos|airport|aéroport|aeropuerto|hotel|hôtel|old town|centre|centro)\b/i);
    }
  });
  it('60. no Flex Round: no transfer-only step, no "flex" copy — ANOTHER EMERGENCY is the transfer', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.some((s) => 'transferOnly' in s && s.transferOnly), lang).toBe(false);
      expect(appCopy(d), lang).not.toMatch(/flex|גמיש|🔁/i);
    }
  });
  it('61–64. no score, no XP, no streak, no mission-local timer', () => {
    for (const lang of LANGS) {
      const copy = appCopy(day(lang));
      expect(copy, lang).not.toMatch(SCOREBOARD);
      expect(copy, lang).not.toMatch(/\bXP\b/);
      expect(copy, lang).not.toMatch(/streak|רצף/i);
      expect(copy, lang).not.toMatch(/timer|seconds|countdown|טיימר|שניות/i);
      expect(JSON.stringify(day(lang)), lang).not.toMatch(/"(timer|timeLimit|seconds|countdown)"/);
    }
  });
  it('65. no first-aid advice: the dispatcher says "stay there" and "stay with the person" — nothing else; no medical instruction, no emergency number, no promise that help WILL arrive on any card', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const all = [...speakable(d), appCopy(d)].join(' | ');
      expect(all, lang).not.toMatch(FIRST_AID);
      expect(all, lang).not.toMatch(/\b(911|112|999|061|091)\b/);
      for (const s of stepsOf(d, 'receipt')) expect(s.text.en, lang).not.toMatch(/safe|will (come|arrive|be there)|everything right|!/i);
    }
  });
});

/* ── the conversation, audio ─────────────────────────────────────────────────────────────────── */

describe('the supported conversation — once (50), a miss is asked again slowly (51–52), audio never blocks (53–54)', () => {
  it('50. the canonical call runs ONCE, supported (not cold): translations on, every line glossed — after everything is taught', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(stepsOf(d, 'dialogue').map((s) => s.dialogueId), lang).toEqual(['emergency']);
      expect(d.dialogues['emergency']!.cold, lang).toBeUndefined();
      for (const l of cinematicTranscript(d.dialogues['emergency']!)) { expect(l.he, lang).toBeTruthy(); if (lang !== 'en') expect(l.tr?.en, lang).toBeTruthy(); }
      expect(dialogueAt(d), lang).toBeGreaterThan(primeAt(d, 'emerg.line.stay-here'));
      expect(dialogueAt(d), lang).toBeGreaterThan(d.steps.findIndex(isStayCheck));
    }
  });
  it('51. a first miss: the dispatcher repeats the SAME line, slowly — then the same choice comes back (once per turn)', () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['emergency']!;
      const slow = dl.nodes.filter((n) => n.slow);
      expect(slow.length, lang).toBe(5);
      for (const n of slow) {
        const turn = dl.nodes.find((x) => x.id === n.next)!;
        const asked = dl.nodes.find((x) => x.next === turn.id && !x.slow)!;
        expect(n.en, `${lang} ${n.id}`).toBe(asked.en);
      }
    }
  });
  it('52. no lecture on a miss: no coaching, no explanation beat, no answer dump — only the line again', () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['emergency']!;
      expect(dl.coaching, lang).toBeUndefined();
      for (const n of dl.nodes) { for (const c of n.choices ?? []) expect(c.coach, lang).toBeUndefined(); expect(n.cue, lang).toBeUndefined(); }
      expect(dl.nodes.filter((n) => n.who === 'npc').length, lang).toBe(6 + 5); // six lines + five slow re-asks, nothing else
    }
  });
  afterEach(() => vi.unstubAllGlobals());
  it('53. every answered line shows the choices AT ONCE, while its audio plays in parallel — nothing waits for the audio', async () => {
    for (const lang of LANGS) {
      const dl = day(lang).dialogues['emergency']!;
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
  it('54. answering mid-line stops the dispatcher\'s line: your answer replaces it — nothing overlaps', async () => {
    class U { text: string; lang = ''; rate = 1; voice: unknown = null; volume = 1; onend: (() => void) | null = null; onerror: ((e: { error: string }) => void) | null = null; constructor(t: string) { this.text = t; } }
    const synth = { speaking: false, current: null as U | null, getVoices: () => [{ name: 'Samantha', lang: 'en-US', localService: true, default: true }], addEventListener() {}, removeEventListener() {}, resume() {},
      cancel() { const u = this.current; this.speaking = false; this.current = null; u?.onerror?.({ error: 'canceled' }); }, speak(u: U) { this.current = u; this.speaking = true; } };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', U);
    vi.resetModules();
    const tts = await import('../../shared/audio/tts.js');
    const q = tts.speak(N_ON_WAY_WHERE[0], 'en');
    void tts.speak(Y_STATION[0], 'en');
    expect(await q).toBe('interrupted');
    expect(synth.current?.text).toBe(Y_STATION[0]);
    tts.cancelSpeech();
  });
});

/* ── coverage, parity ────────────────────────────────────────────────────────────────────────── */

describe('coverage and parity (48–49)', () => {
  it('every chunk is really in the locked conversation, and the chunks account for every word of it', () => {
    for (const lang of LANGS) {
      const lines = LOCKED[lang].map((l) => l.slice(5));
      for (const c of M27_CONCEPTS) expect(lines.some((l) => hasChunk(l, c.chunk[lang])), `${lang} ${c.id}`).toBe(true);
      const words = new Set(M27_CONCEPTS.flatMap((c) => plain(c.chunk[lang]).trim().split(' ')));
      for (const l of lines) for (const w of plain(l).trim().split(' ')) expect(words.has(w), `${lang}: “${w}” in “${l}”`).toBe(true);
    }
  });
  for (const lang of LANGS) it(`48. ${lang}: coverage complete — every chunk is TAUGHT HERE, COMPREHENSION, VERIFIED PRIOR or CONTEXT ONLY, exactly as M27_CLASS says (computed, not assumed)`, () => {
    for (const c of M27_CONCEPTS) expect(classify(lang, c.id), `${lang} ${c.id}`).toBe(M27_CLASS[c.id]);
    expect(Object.keys(M27_CLASS).sort()).toEqual(M27_CONCEPTS.map((c) => c.id).sort());
    // context only = never tested, before the call or after it
    const tested = quickRounds(day(lang)).flatMap(([, r]) => [heardIn(day(lang), r), ...r.options.map((o) => said(day(lang), o))]);
    for (const id of M27_CONTEXT_ONLY) expect(tested.some((t) => hasChunk(t, M27_CONCEPTS.find((c) => c.id === id)!.chunk[lang])), `${lang} ${id}`).toBe(false);
  });
  it('a card is a teaching encounter; a board, a tap or a quick reply never is', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      for (const e of teachingEncounters(d)) expect(d.steps[e.step]!.kind, lang).toBe('prime');
    }
  });
  it('49. EN / ES / FR parity: the same journey, step for step, each in its own words', () => {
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

describe('visuals, the companion, video and the release (68–71)', () => {
  it('the arc: 🆘 ASK FOR HELP → 🙋 who is hurt → 🚑 GET AN AMBULANCE → 📍 GIVE YOUR LOCATION → ⏳ WHAT TO DO NOW → the call → ⚡ NO HELP → 🚨 ANOTHER EMERGENCY → ✅ CALL COMPLETE', () => {
    const kinds = day('en').steps.map((s) => (s.kind === 'video' ? `video:${s.mode}` : s.kind === 'quickReply' && s.challenge ? 'quickReply:speed' : s.kind));
    expect(kinds).toEqual([
      'talk',
      'prime', 'quickReply', 'visualMatch', 'quickReply', // 🆘 what's wrong → 🙋 who are they asking about → are you hurt
      'prime', 'quickReply', // 🚑 ambulance or the police
      'prime', 'quickReply', // 📍 where are you
      'prime', 'visualMatch', 'receipt', // ⏳ the instruction → the board, complete
      'dialogue',
      'quickReply:speed',
      'video:again',
      'quickReply', 'visualMatch', 'receipt', 'summary',
    ]);
    expect(stepsOf(day('en'), 'prime').map((p) => p.label?.en)).toEqual(['🆘 ASK FOR HELP', '🚑 GET AN AMBULANCE', '📍 GIVE YOUR LOCATION', '⏳ WHAT TO DO NOW']);
  });
  it('70–71. visual slots: READY assets resolve with language parity; sensitive meanings remain deterministic', () => {
    expect(Object.keys(M27_SLOTS)).toEqual(['emergency-call', 'someone-hurt', 'ambulance', 'train-station', 'stay-with-person']);
    expect(Object.keys(M27_PROPS)).toEqual(['emergency-card']);
    const looks = new Set(cardsOf(day('en')).map((w) => w.image ?? w.emoji));
    for (const s of Object.values(M27_SLOTS)) {
      expect(s.emoji).toBeTruthy();
      expect(looks).toContain(s.image ?? s.emoji);
      if (s.image) expect(existsSync(fileURLToPath(new URL(`../../../public/${s.image}`, import.meta.url)))).toBe(true);
    }
    for (const s of [M27_SLOTS['someone-hurt'], M27_SLOTS.ambulance, M27_SLOTS['stay-with-person'], M27_PROPS['emergency-card']]) expect(s.image).toBeUndefined();
    const manifest = readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION27_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
    expect(manifest).toMatch(/READY/);
    for (const key of [...Object.keys(M27_SLOTS), ...Object.keys(M27_PROPS)]) expect(manifest, key).toContain(`\`${key}\``);
    expect(manifest).toMatch(/no first aid/i);
    const pics = (lang: CoverageLang) => cardsOf(day(lang)).map((w) => [w.key, w.image ?? w.emoji]);
    expect(pics('es')).toEqual(pics('en'));
    expect(pics('fr')).toEqual(pics('en'));
  });
  it('the companion introduces the taps as comprehension — what the dispatcher means — never the learner\'s answer', () => {
    const d = day('en');
    expect(coachFor(d.steps, d.steps.findIndex((s) => s.kind === 'visualMatch'), BOOTCAMP_PLAN[26]!.id)!.line.en).toBe('Hear the dispatcher — and tap what they mean.');
  });
  it('69. video: the standard resolver ({lang}_27.mp4) decides — a release without the file has NO Mission 27 video UI (the step is skipped); replay keeps progress', () => {
    const none: VideoManifest = { en: [], es: [], fr: [] } as unknown as VideoManifest;
    for (const lang of LANGS) {
      const d = day(lang);
      expect(missionVideo(lang, 26, none), lang).toBeUndefined();
      expect(JSON.stringify(d), lang).not.toMatch(/\.mp4/);
      expect(d.steps.filter((s) => s.kind === 'video').map((s) => (s as { mode: string }).mode)).toEqual(['again']);
      const phases = missionPhases(d);
      for (let i = phases.practiceStart; i < d.steps.length; i++) {
        const kind = d.steps[i]!.kind;
        expect(practiceReplay({ hasVideo: false, hasConversation: true, stepKind: kind, index: i })).toBe(i === 0 ? 'listen' : null);
      }
    }
  });
  it('68. the unrelated {lang}_26.mp4 files are NOT in the repository (untracked, never committed by this pass), and no Mission 27 video is either', () => {
    const root = fileURLToPath(new URL('../../../../../', import.meta.url));
    if (!existsSync(`${root}.git`)) return; // an exported tree: nothing to check
    const tracked = execFileSync('git', ['ls-files', 'apps/web/public/videos'], { cwd: root, encoding: 'utf8' });
    expect(tracked).not.toMatch(/_26\.mp4/);
    expect(tracked).not.toMatch(/_27\.mp4/);
  });
});
