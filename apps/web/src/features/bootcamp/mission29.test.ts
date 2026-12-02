import { beforeAll, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { missionVideo } from '../videos/missionVideo.js';
import { coachFor } from '../companion/companionCoach.js';
import { cinematicTranscript } from './exportDialogue.js';
import { hasChunk, plain, type CoverageLang } from './mission01Coverage.js';
import { M29_CONCEPTS, type M29Class } from './mission29Coverage.js';
import { hidesConversation, isAdaptiveCheckpoint, isPerformance, missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import { MISSION_CONCEPTS, learnedBefore, missionContent, missionWalk, senseWords, teachingEncounters } from './priorLearning.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { LINE, SCENES } from './core/dressRehearsal.js';
import {
  NORMAL_RATE, RESCUE_AFTER, SLOW_RATE, nsProgress, nsScreen, nsSpeech, proceed, replayOf, rescueOpen, respond, startNoSubtitles,
  type NoSubtitlesPlan, type NsState, type NsTurn,
} from './noSubtitles.js';
import type { BootcampDayContent, BootcampStep } from './types.js';
import type { VideoManifest } from '../videos/videoConvention.js';
import type * as ViewModule from './NoSubtitlesStep.js';

/**
 * Mission 29 — Dress Rehearsal: Full Evening. ONE continuous evening: 🚕 ride (3) → 🍴 dinner (4) → the meal (3) → 👛 pay
 * (3) → ✅ EVENING COMPLETE. Thirteen decisions, nothing taught, no No Help, no Quick Mix, no second final. The line is
 * WRITTEN (never translated before the answer); a miss is said again slowly; a second miss shows that one line's meaning.
 * The third stage is a neutral 🍽️ until the steak is served. The strict prior audit (learnedBefore(lang, 29)) needed NO
 * canonical change. Numbered tests follow the brief (1–83).
 */
const LANGS = ['en', 'es', 'fr'] as const;
type Lang = CoverageLang;
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const day = (lang: Lang, n = 29): BootcampDayContent => missionContent(lang, n);
type RS = Extract<BootcampStep, { kind: 'rehearsal' }>;
const planOf = (lang: Lang): NoSubtitlesPlan => day(lang).steps.find((s): s is RS => s.kind === 'rehearsal')!.plan;
const memo = new Map<string, ReturnType<typeof learnedBefore>>();
const learned = (lang: Lang, n: number) => { const k = `${lang}:${n}`; if (!memo.has(k)) memo.set(k, learnedBefore(lang, n)); return memo.get(k)!; };
const prior = (lang: Lang) => learned(lang, 29);
const after = (lang: Lang) => learned(lang, 30);
const newWords = (lang: Lang, text: string): string[] => senseWords(text, lang).filter((w) => !prior(lang).words.has(w));
const prepared = (lang: Lang, chunk: string): boolean => prior(lang).knowsChunk(chunk) || newWords(lang, chunk).length === 0;
const turnOf = (p: NoSubtitlesPlan, id: string): NsTurn => p.turns.find((t) => t.id === id)!;
const correctOf = (t: NsTurn) => t.options.find((o) => o.id === t.correct)!;
const GRAMMAR = /grammar|tense|pronoun|conjugat|\bmodal|imperative|adjective|\bverbs?\b|\bnoun\b|preposition|syntax|remember this|today you will learn|דקדוק|זמן עבר|זמן עתיד|כינוי|ציווי|נטייה|הטיה|פועל|שם עצם|שם תואר|מילת יחס|היום תלמד/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|accuracy|stars?\b|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות|דיוק|כוכבים/i;
const SCENE_IDS = ['dr-taxi', 'dr-order', 'dr-problem', 'dr-pay'];

/** The brief's canonical evening — compared EXACTLY. No line needed a change. */
const LOCKED: Record<Lang, string[][]> = {
  en: [
    ['NPC: Good evening! Where to?', 'YOU: To this address, please.', 'NPC: No problem. First time in the city?', "YOU: Yes, it's my first time here.", 'NPC: …We are almost there. Is here okay?', 'YOU: Stop here, please. Keep the change.', 'NPC: Thank you very much! Have a lovely evening!'],
    ['NPC: Welcome! A table for how many people?', 'YOU: A table for two, please.', 'NPC: Perfect, follow me. Are you ready to order?', "YOU: I'll have the pasta, please.", 'NPC: Of course. Anything to drink?', 'YOU: A bottle of water, please.', 'NPC: Anything else?', "YOU: That's all, thanks.", 'NPC: Coming right up!'],
    ["NPC: Here's your meal — one steak!", "YOU: This isn't what I ordered.", "NPC: Oh no, I'm so sorry! What did you order?", 'YOU: I ordered the pasta.', "NPC: Of course — I'll bring the right one right away.", 'YOU: No problem, thank you.', "NPC: Thank you for your patience. Here's your pasta."],
    ['NPC: Is everything okay?', 'YOU: Yes, that was delicious! The bill, please.', "NPC: Here's your bill. That's twenty euros. Cash or card?", 'YOU: By card, please.', 'NPC: Insert your card here… all done. Would you like the receipt?', 'YOU: Yes, please.', 'NPC: Here you go. Have a lovely evening!'],
  ],
  es: [
    ['NPC: ¡Buenas noches! ¿A dónde va?', 'YOU: A esta dirección, por favor.', 'NPC: Sin problema. ¿Es su primera vez en la ciudad?', 'YOU: Sí, es mi primera vez aquí.', 'NPC: …Ya casi llegamos. ¿Aquí está bien?', 'YOU: Pare aquí, por favor. Quédese con el cambio.', 'NPC: ¡Muchas gracias! ¡Buenas noches!'],
    ['NPC: ¡Bienvenido! ¿Una mesa para cuántas personas?', 'YOU: Una mesa para dos, por favor.', 'NPC: Perfecto, sígame. ¿Están listos para pedir?', 'YOU: Voy a tomar la pasta, por favor.', 'NPC: Claro. ¿Algo de beber?', 'YOU: Una botella de agua, por favor.', 'NPC: ¿Algo más?', 'YOU: Eso es todo, gracias.', 'NPC: ¡Enseguida se lo traigo!'],
    ['NPC: Aquí tiene su plato — ¡un filete!', 'YOU: Esto no es lo que pedí.', 'NPC: ¡Ay, lo siento muchísimo! ¿Qué pidió?', 'YOU: Pedí la pasta.', 'NPC: Claro — le traigo el correcto enseguida.', 'YOU: No pasa nada, gracias.', 'NPC: Gracias por su paciencia. Aquí tiene su pasta.'],
    ['NPC: ¿Va todo bien?', 'YOU: ¡Sí, estaba delicioso! La cuenta, por favor.', 'NPC: Aquí tiene la cuenta. Son veinte euros. ¿Efectivo o tarjeta?', 'YOU: Con tarjeta, por favor.', 'NPC: Inserte su tarjeta aquí… listo. ¿Quiere el recibo?', 'YOU: Sí, por favor.', 'NPC: Aquí tiene. ¡Buenas noches!'],
  ],
  fr: [
    ['NPC: Bonsoir ! Où allez-vous ?', 'YOU: À cette adresse, s’il vous plaît.', 'NPC: Pas de problème. C’est votre première fois dans la ville ?', 'YOU: Oui, c’est ma première fois ici.', 'NPC: …On est presque arrivés. Ici, ça va ?', 'YOU: Arrêtez-vous ici, s’il vous plaît. Gardez la monnaie.', 'NPC: Merci beaucoup ! Passez une bonne soirée !'],
    ['NPC: Bienvenue ! Une table pour combien de personnes ?', 'YOU: Une table pour deux, s’il vous plaît.', 'NPC: Parfait, suivez-moi. Vous êtes prêts à commander ?', 'YOU: Je vais prendre les pâtes, s’il vous plaît.', 'NPC: Bien sûr. Quelque chose à boire ?', 'YOU: Une bouteille d’eau, s’il vous plaît.', 'NPC: Autre chose ?', 'YOU: C’est tout, merci.', 'NPC: Ça arrive tout de suite !'],
    ['NPC: Voici votre plat — un steak !', 'YOU: Ce n’est pas ce que j’ai commandé.', 'NPC: Oh non, je suis vraiment désolé ! Qu’avez-vous commandé ?', 'YOU: J’ai commandé les pâtes.', 'NPC: Bien sûr — je vous apporte le bon tout de suite.', 'YOU: Pas de problème, merci.', 'NPC: Merci de votre patience. Voici vos pâtes.'],
    ['NPC: Tout va bien ?', 'YOU: Oui, c’était délicieux ! L’addition, s’il vous plaît.', 'NPC: Voici l’addition. Ça fait vingt euros. Espèces ou carte ?', 'YOU: Par carte, s’il vous plaît.', 'NPC: Insérez votre carte ici… c’est bon. Vous voulez le ticket ?', 'YOU: Oui, s’il vous plaît.', 'NPC: Voilà. Passez une bonne soirée !'],
  ],
};
const HEBREW = [
  ['ערב טוב! לאן?', 'לכתובת הזאת, בבקשה.', 'אין בעיה. פעם ראשונה בעיר?', 'כן, זו הפעם הראשונה שלי כאן.', '…כמעט הגענו. כאן זה בסדר?', 'עצור כאן, בבקשה. תשאיר את העודף.', 'תודה רבה! ערב נעים!'],
  ['ברוך הבא! שולחן לכמה אנשים?', 'שולחן לשניים, בבקשה.', 'מצוין, בואו אחריי. מוכנים להזמין?', 'אני אקח את הפסטה, בבקשה.', 'כמובן. משהו לשתות?', 'בקבוק מים, בבקשה.', 'עוד משהו?', 'זה הכל, תודה.', 'תכף מגיע!'],
  ['הנה הארוחה שלך — סטייק אחד!', 'זה לא מה שהזמנתי.', 'אוי לא, אני מצטער מאוד! מה הזמנת?', 'הזמנתי את הפסטה.', 'כמובן — אביא את הנכון מיד.', 'אין בעיה, תודה.', 'תודה על הסבלנות. הנה הפסטה שלך.'],
  ['הכל בסדר?', 'כן, היה טעים מאוד! החשבון, בבקשה.', 'הנה החשבון. זה עשרים יורו. מזומן או כרטיס?', 'בכרטיס, בבקשה.', 'הכנס את הכרטיס כאן… הכל מוכן. רוצה קבלה?', 'כן, בבקשה.', 'בבקשה. ערב נעים!'],
];
const script = (lang: Lang): string[][] => SCENE_IDS.map((id) => cinematicTranscript(day(lang).dialogues[id]!).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`));

function walk(plan: NoSubtitlesPlan, pick: (t: NsTurn, s: NsState) => string[] = (t) => [t.correct]): { states: NsState[]; taps: number; answers: number; continues: number } {
  let s = startNoSubtitles();
  const states = [s];
  let answers = 0;
  let continues = 0;
  for (let guard = 0; guard < 500 && s.phase !== 'result'; guard++) {
    const screen = nsScreen(plan, s);
    if (screen.kind === 'ask') for (const id of pick(screen.turn, s)) { answers++; s = respond(plan, s, id); states.push(s); }
    else if (screen.kind === 'said') { s = proceed(plan, s); states.push(s); }
    else if (screen.kind === 'scene-end') { continues++; s = proceed(plan, s); states.push(s); }
  }
  continues++; // ✅ result → Continue
  return { states, taps: answers + continues, answers, continues };
}
function reach(p: NoSubtitlesPlan, id: string): NsState {
  let s = startNoSubtitles();
  for (let guard = 0; guard < 200; guard++) {
    const sc = nsScreen(p, s);
    if (sc.kind === 'ask' && sc.turn.id === id) return s;
    s = sc.kind === 'ask' ? respond(p, s, sc.turn.correct) : proceed(p, s);
  }
  throw new Error(`no line ${id}`);
}
const decode = (html: string): string => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const textOf = (html: string): string => plain(decode(html).replace(/<[^>]+>/g, ' '));
const has = (html: string, text: string): boolean => textOf(html).includes(` ${plain(text).trim()} `);

let view: typeof ViewModule;
beforeAll(async () => {
  const disk = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
  view = await import('./NoSubtitlesStep.js');
});
const draw = (p: NoSubtitlesPlan, s: NsState): string => renderToStaticMarkup(createElement(view.NoSubtitlesView, { plan: p, state: s, onChange: () => undefined, onDone: () => undefined }));

/* ── place, shape and budget ──────────────────────────────────────────────────────────────────── */

describe('ONE evening, in its place (1–14, 52–53, 74–75)', () => {
  it('1–2. Mission 29 — "Dress Rehearsal: Full Evening" — after No Subtitles, before the finale (registry key 28)', () => {
    expect(BOOTCAMP_PLAN[28]!.id).toBe('dress-rehearsal');
    expect(missionNumber(BOOTCAMP_PLAN[28]!.day)).toBe(29);
    expect([BOOTCAMP_PLAN[27]!.id, BOOTCAMP_PLAN[29]!.id]).toEqual(['no-subtitles', 'complete-day-abroad']);
    for (const lang of LANGS) {
      const talk = day(lang).steps[0]!;
      expect(talk.kind === 'talk' && talk.title.en, lang).toBe('Mission 29: Dress Rehearsal: Full Evening');
    }
  });
  it('the opening is ONE short card — 🌙 "Handle the evening on your own." — no scenes listed, the problem never previewed', () => {
    for (const lang of LANGS) {
      const talk = day(lang).steps[0]!;
      if (talk.kind !== 'talk') throw new Error('no opening card');
      expect([talk.icon, talk.body.map((b) => b.en), talk.body.map((b) => b.he)]).toEqual(['🌙', ['Handle the evening on your own.'], ['עוברים את הערב — לבד.']]);
      expect(JSON.stringify(talk), lang).not.toMatch(/wrong|problem|mistake|steak|goes wrong|תקלה|בעיה|טעות|סטייק|taxi|restaurant|payment|מונית|מסעדה|תשלום/i);
    }
    expect(coachFor(day('en').steps, 0, 'dress-rehearsal')!.line.en).toBe('A whole evening, in one take.');
    expect(coachFor(day('en').steps, 1, 'dress-rehearsal')).toBeNull();
  });
  it('3–4. four moments, in order — 🚕 ride → 🍴 dinner → the meal → 👛 pay — 3 · 4 · 3 · 3 decisions', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.scenes.map((s) => s.id), lang).toEqual(['ride', 'dinner', 'meal', 'pay']);
      expect(p.scenes.map((s) => p.turns.filter((t) => t.scene === s.id).length), lang).toEqual([3, 4, 3, 3]);
      expect(p.turns.map((t) => t.id), lang).toEqual(['where-to', 'first-time', 'here-okay', 'table', 'order', 'drink', 'anything-else', 'steak', 'what-ordered', 'right-one', 'okay', 'cash-card', 'receipt']);
      expect(Object.keys(day(lang).dialogues), lang).toEqual(SCENE_IDS);
    }
  });
  it('5–6. exactly 13 decisions (ceiling 14) — every one a real choice: one line fits, one or two do not', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns, lang).toHaveLength(13);
      expect(p.turns.length + p.mix.length).toBeLessThanOrEqual(14);
      for (const t of p.turns) {
        expect(t.options.length, `${lang} ${t.id}`).toBeGreaterThanOrEqual(2);
        expect(t.options.length, `${lang} ${t.id}`).toBeLessThanOrEqual(3);
        expect(t.options.filter((o) => o.id === t.correct), `${lang} ${t.id}`).toHaveLength(1);
      }
    }
  });
  it('7–13. a rehearsal, not a lesson: no Prime card, deck, builder, No Help, Quick Mix or extra final — the one rehearsal step', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.map((s) => s.kind), lang).toEqual(['talk', 'rehearsal', 'video', 'summary']);
      expect(teachingEncounters(d), lang).toEqual([]);
      expect(planOf(lang).mix, lang).toEqual([]);
      expect(JSON.stringify(d.steps), lang).not.toMatch(/no help|quick mix|another evening|בלי עזרה|מיקס/i);
      expect(isAdaptiveCheckpoint(d), lang).toBe(false);
    }
  });
  it('9. zero grammar — nothing the learner reads names a rule or says "remember this"', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const copy = [...Object.values(p.copy), ...p.scenes.flatMap((s) => [s.label, s.understood, ...(s.veil ? [s.veil.label] : [])]), ...p.turns.flatMap((t) => (t.cue ? [t.cue] : []))].flatMap((x) => [x?.he ?? '', x?.en ?? '']);
      const talk = day(lang).steps[0]!;
      if (talk.kind === 'talk') copy.push(...[talk.title, ...talk.body, talk.cta].flatMap((x) => [x?.he ?? '', x?.en ?? '']));
      expect(copy.join(' | '), lang).not.toMatch(GRAMMAR);
    }
  });
  it('14. the payment IS the final: its last line is followed only by ✅ EVENING COMPLETE', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns.at(-1)!.id).toBe('receipt');
      const end = walk(p).states;
      const last = end.at(-1)!;
      expect([last.phase, end.at(-2)!.beat], lang).toEqual(['result', 'scene-end']);
      expect(nsScreen(p, end.at(-2)!).kind === 'scene-end' && (nsScreen(p, end.at(-2)!) as { scene: { id: string } }).scene.id).toBe('pay');
    }
  });
  it('52–53, 74. continuous: one light tap between moments, none before one — 1 + 13 + 4 + 1 = 19 clean taps', () => {
    for (const lang of LANGS) {
      const w = walk(planOf(lang));
      expect([w.answers, w.continues], lang).toEqual([13, 5]); // four moment ends + the result
      expect(1 + w.taps, lang).toBe(19);
      expect(1 + w.taps).toBeLessThanOrEqual(30);
      for (let i = 1; i < w.states.length; i++) if (w.states[i - 1]!.beat === 'scene-end' && w.states[i]!.phase !== 'result') expect(w.states[i]!.beat, lang).toBe('ask');
    }
  });
  it('75. EN / ES / FR parity — the same moments, decisions, options, intents and answers; each language in its own words', () => {
    const shape = (p: NoSubtitlesPlan) => [p.id, p.subtitles, p.scenes.map((s) => [s.id, s.icon, s.veil ?? null, s.art, s.cast, s.label, s.understood]), p.turns.map((t) => [t.id, t.scene, t.asks, t.correct, t.cue ?? null, Boolean(t.wrapper), t.options.map((o) => [o.id, o.intent, o.itemId.slice(3)])]), p.copy];
    for (const lang of ['es', 'fr'] as const) {
      expect(shape(planOf(lang)), lang).toEqual(shape(planOf('en')));
      planOf(lang).turns.forEach((t, i) => {
        const en = planOf('en').turns[i]!;
        expect(t.line.en, `${lang} ${t.id}`).not.toBe(en.line.en);
        expect([t.line.tr?.en, t.line.he], `${lang} ${t.id}`).toEqual([en.line.en, en.line.he]);
      });
    }
  });
});

/* ── the dialogue: locked ─────────────────────────────────────────────────────────────────────── */

describe('the canonical evening — locked, no change needed (15, 76)', () => {
  it('76. the evening is exactly the brief\'s, in every language (and the Hebrew support) — the audit changed NO line', () => {
    for (const lang of LANGS) expect(script(lang), lang).toEqual(LOCKED[lang]);
    expect(SCENE_IDS.map((id) => cinematicTranscript(day('en').dialogues[id]!).map((l) => l.he))).toEqual(HEBREW);
    // The decisions are those lines: each turn's line and answer are the brief's, in order.
    for (const lang of LANGS) {
      const flat = LOCKED[lang].flat();
      planOf(lang).turns.forEach((t) => {
        const at = flat.indexOf(`NPC: ${t.line.en}`);
        expect(at, `${lang} ${t.id}`).toBeGreaterThanOrEqual(0);
        expect(flat[at + 1], `${lang} ${t.id}`).toBe(`YOU: ${correctOf(t).text}`);
      });
    }
  });
});

/* ── the strict prior audit ──────────────────────────────────────────────────────────────────── */

describe('STRICT PRIOR AUDIT — learnedBefore(lang, 29), per language (15–45)', () => {
  // 16–29: the learner's thirteen lines (and the parts the brief names) — learned whole, or every part learned.
  const SAID: [number, string, Record<Lang, string[]>][] = [
    [16, 'To this address, please.', { en: ['To this address, please.'], es: ['A esta dirección, por favor.'], fr: ['À cette adresse, s’il vous plaît.'] }],
    [17, "Yes, it's my first time here.", { en: ["Yes, it's my first time here."], es: ['Sí, es mi primera vez aquí.'], fr: ['Oui, c’est ma première fois ici.'] }],
    [18, 'Stop here, please.', { en: ['Stop here, please.'], es: ['Pare aquí, por favor.'], fr: ['Arrêtez-vous ici, s’il vous plaît.'] }],
    [19, 'Keep the change.', { en: ['Keep the change.'], es: ['Quédese con el cambio.'], fr: ['Gardez la monnaie.'] }],
    [20, 'A table for two, please.', { en: ['A table for two, please.'], es: ['Una mesa para dos, por favor.'], fr: ['Une table pour deux, s’il vous plaît.'] }],
    [21, "I'll have the pasta, please.", { en: ["I'll have", 'the pasta', 'please'], es: ['Voy a tomar', 'la pasta', 'por favor'], fr: ['Je vais prendre', 'les pâtes', 's’il vous plaît'] }],
    [22, 'A bottle of water, please.', { en: ['A bottle of water, please.'], es: ['Una botella de agua, por favor.'], fr: ['Une bouteille d’eau, s’il vous plaît.'] }],
    [23, "That's all, thanks.", { en: ["That's all, thanks."], es: ['Eso es todo, gracias.'], fr: ['C’est tout, merci.'] }],
    [24, "This isn't what I ordered.", { en: ["This isn't what I ordered."], es: ['Esto no es lo que pedí.'], fr: ['Ce n’est pas ce que j’ai commandé.'] }],
    [25, 'I ordered the pasta.', { en: ['I ordered the pasta.'], es: ['Pedí la pasta.'], fr: ['J’ai commandé les pâtes.'] }],
    [26, 'No problem, thank you.', { en: ['No problem', 'thank you'], es: ['No pasa nada', 'gracias'], fr: ['Pas de problème', 'merci'] }],
    [27, 'Yes, that was delicious! The bill, please.', { en: ['Yes, that was delicious! The bill, please.'], es: ['¡Sí, estaba delicioso! La cuenta, por favor.'], fr: ['Oui, c’était délicieux ! L’addition, s’il vous plaît.'] }],
    [28, 'By card, please.', { en: ['By card, please.'], es: ['Con tarjeta, por favor.'], fr: ['Par carte, s’il vous plaît.'] }],
    [29, 'Yes, please.', { en: ['Yes, please.'], es: ['Sí, por favor.'], fr: ['Oui, s’il vous plaît.'] }],
  ];
  for (const [n, name, parts] of SAID) {
    it(`${n}. "${name}" — fair: learned as a chunk${parts.en.length > 1 ? ', or every part of it' : ''} before Mission 29, in every language`, () => {
      for (const lang of LANGS) for (const part of parts[lang]) expect(prior(lang).knowsChunk(part), `${lang} ${part}`).toBe(true);
    });
  }
  it('15. every line the learner says (and every line offered) is a sentence of Missions 01–28 (same id) — said as taught, or two said together', () => {
    for (const lang of LANGS) {
      const earlier = new Map(BOOTCAMP_PLAN.slice(0, 28).flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items).map((i) => [i.id, i.text]));
      for (const t of planOf(lang).turns) for (const o of t.options) {
        expect(earlier.has(o.itemId), `${lang} ${o.itemId}`).toBe(true);
        expect(prepared(lang, o.text), `${lang} ${o.text}`).toBe(true);
        expect(o.text === earlier.get(o.itemId) || hasChunk(o.text, earlier.get(o.itemId)!), `${lang} ${o.text}`).toBe(true);
      }
      for (const it of day(lang).items) expect(earlier.get(it.id), `${lang} ${it.id}`).toBe(it.text);
    }
  });
  it('43. Keep the change — AUDITED: a covered Mission 07 chunk in every language, used as is (said after "Stop here, please.")', () => {
    const keep = { en: 'Keep the change.', es: 'Quédese con el cambio.', fr: 'Gardez la monnaie.' } as const;
    for (const lang of LANGS) {
      expect(prior(lang).concepts.some((c) => c.id === 'm07:keep-change' && plain(c.chunk) === plain(keep[lang])), lang).toBe(true);
      expect(correctOf(turnOf(planOf(lang), 'here-okay')).text.endsWith(keep[lang]), lang).toBe(true);
    }
  });
  it('41–42. the receipt question — AUDITED: a covered Mission 03 chunk in every language (FR "ticket" = receipt, never a transport ticket: that is "billet"); kept, not taught here', () => {
    const q = { en: 'Would you like the receipt?', es: '¿Quiere el recibo?', fr: 'Vous voulez le ticket ?' } as const;
    for (const lang of LANGS) {
      expect(prior(lang).concepts.some((c) => c.id === 'm03:receipt' && plain(c.chunk) === plain(q[lang])), lang).toBe(true);
      expect(turnOf(planOf(lang), 'receipt').line.en.endsWith(q[lang]), lang).toBe(true);
    }
    // French "ticket" means a receipt everywhere it is taught; a transport ticket is "billet".
    for (let m = 1; m < 29; m++) for (const e of teachingEncounters(missionContent('fr', m))) if (/\bticket\b/i.test(e.text)) expect(e.text, `M${m}`).not.toMatch(/billet|métro|train|bus/i);
    expect(teachingEncounters(day('fr')).length).toBe(0); // nothing taught here
  });
  // 30–40: every answer-driving line: the part that decides it is verified prior; anything new is only context around it.
  const ASKED: [number, string, NsTurn['asks']][] = [
    [31, 'where-to', 'address'], [32, 'first-time', 'first-time'], [33, 'here-okay', 'stop'], [34, 'table', 'table'], [35, 'order', 'order'],
    [36, 'drink', 'drink'], [37, 'anything-else', 'done'], [38, 'what-ordered', 'what-ordered'], [39, 'okay', 'finish'], [40, 'cash-card', 'payment'],
  ];
  for (const [n, id, intent] of ASKED) {
    it(`${n}. ${id}: fair — its verified core decides; exactly one option answers it (${intent})`, () => {
      for (const lang of LANGS) {
        const t = turnOf(planOf(lang), id);
        expect([t.asks, correctOf(t).intent], `${lang} ${id}`).toEqual([intent, intent]);
        expect(t.options.filter((o) => o.intent === t.asks), `${lang} ${id}`).toHaveLength(1);
        expect(prepared(lang, t.core), `${lang} ${id}`).toBe(true);
      }
    });
  }
  it('30, 45. the audit is complete: every answer-driving line has a verified core in it; new words sit only inside its declared wrapper', () => {
    for (const lang of LANGS) for (const t of planOf(lang).turns) {
      expect(hasChunk(t.line.en, t.core), `${lang} ${t.id}: ${t.core}`).toBe(true);
      expect(prepared(lang, t.core), `${lang} ${t.id}: ${t.core}`).toBe(true);
      const wrap = t.wrapper ? senseWords(t.wrapper, lang) : [];
      expect(newWords(lang, t.line.en).filter((w) => !wrap.includes(w)), `${lang} ${t.id}`).toEqual([]);
      for (const o of t.options) if (t.wrapper) expect(hasChunk(o.text, t.wrapper), `${lang} ${o.text}`).toBe(false);
    }
    // Exactly what is new, and where: "how many people" (all three), ES "ciudad" — never what decides an answer.
    expect(newWords('en', planOf('en').turns.map((t) => t.line.en).join(' '))).toEqual(['many', 'people']);
    expect(newWords('es', planOf('es').turns.map((t) => t.line.en).join(' '))).toEqual(['ciudad', 'cuántas', 'personas']);
    expect(newWords('fr', planOf('fr').turns.map((t) => t.line.en).join(' '))).toEqual(['personnes']);
  });
  it('the wrong dish and the promise are prior too: "one steak", "I\'ll bring the right one", "What did you order?"', () => {
    for (const lang of LANGS) for (const id of ['steak', 'what-ordered', 'right-one']) expect(prepared(lang, turnOf(planOf(lang), id).core), `${lang} ${id}`).toBe(true);
  });
});

/* ── coverage ─────────────────────────────────────────────────────────────────────────────────── */

describe('coverage — computed, never taken from the table (44, 62)', () => {
  /** A pause ("…We are almost there") is not part of a word. */
  const inLine = (line: string, chunk: string): boolean => hasChunk(line.replace(/…/g, ' '), chunk);
  const classify = (lang: Lang, chunk: string): M29Class | 'UNACCOUNTED' => {
    const p = planOf(lang);
    if (p.turns.some((t) => plain(t.core) === plain(chunk))) return 'prior-answer';
    if (p.turns.some((t) => t.options.some((o) => o.text === chunk))) return prior(lang).knowsChunk(chunk) ? 'prior-production' : 'transferable';
    if (p.turns.some((t) => inLine(t.line.en, chunk))) return 'wrapper';
    if (p.scenes.some((s) => inLine(s.closing.en, chunk))) return 'context';
    return 'UNACCOUNTED';
  };
  it('44, 62. every chunk is accounted for and its class computed: production · answer-driving · transferable · wrapper · context — nothing TAUGHT HERE', () => {
    for (const lang of LANGS) for (const c of M29_CONCEPTS) expect(classify(lang, c.chunk[lang]), `${lang} ${c.id}: ${c.chunk[lang]}`).toBe(c.cls);
    expect(new Set(M29_CONCEPTS.map((c) => c.cls))).toEqual(new Set(['prior-production', 'prior-answer', 'transferable', 'wrapper', 'context']));
  });
  it('the table covers the plan: every core and every option is in it; every transferable line is prepared word by word', () => {
    for (const lang of LANGS) {
      const listed = new Set(M29_CONCEPTS.map((c) => plain(c.chunk[lang])));
      for (const t of planOf(lang).turns) {
        expect(listed.has(plain(t.core)), `${lang} core ${t.core}`).toBe(true);
        for (const o of t.options) expect(listed.has(plain(o.text)), `${lang} option ${o.text}`).toBe(true);
      }
      for (const c of M29_CONCEPTS.filter((x) => x.cls === 'transferable')) expect(newWords(lang, c.chunk[lang]), `${lang} ${c.id}`).toEqual([]);
    }
  });
});

/* ── what is on screen ────────────────────────────────────────────────────────────────────────── */

describe('ON SCREEN — written, never translated; no fact before its moment (46–48, 64, 83)', () => {
  it('the line is written in the language being learned and never translated before the answer; no other line is on screen', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const others = (t: NsTurn) => [...p.turns.filter((x) => x.id !== t.id).map((x) => x.line), ...p.scenes.map((s) => s.closing)];
      for (const s of walk(p).states) {
        const sc = nsScreen(p, s);
        if (sc.kind !== 'ask') continue;
        const html = draw(p, s);
        expect(html).toContain('data-subtitles="on"');
        expect(has(html, sc.turn.line.en), `${lang} ${sc.turn.id}`).toBe(true);
        expect(has(html, sc.turn.line.he), `${lang} ${sc.turn.id} he`).toBe(false);
        if (sc.turn.line.tr) expect(has(html, sc.turn.line.tr.en!), `${lang} ${sc.turn.id} gloss`).toBe(false);
        for (const l of others(sc.turn)) if (!hasChunk(sc.turn.line.en, l.en)) expect(has(html, l.en), `${lang} ${sc.turn.id}: ${l.en}`).toBe(false);
      }
    }
  });
  it('46. no fact before its moment: the dish, the drink, the table size, the steak, the amount, the payment and the receipt appear only when the evening reaches them', () => {
    const FACT: Record<Lang, [string, string][]> = {
      en: [['two', 'table'], ['pasta', 'order'], ['water', 'drink'], ['steak', 'steak'], ['twenty', 'cash-card'], ['card', 'cash-card'], ['cash', 'cash-card'], ['receipt', 'receipt'], ['bill', 'okay']],
      es: [['dos', 'table'], ['pasta', 'order'], ['agua', 'drink'], ['filete', 'steak'], ['veinte', 'cash-card'], ['tarjeta', 'cash-card'], ['efectivo', 'cash-card'], ['recibo', 'receipt'], ['cuenta', 'okay']],
      fr: [['deux', 'table'], ['pâtes', 'order'], ['eau', 'drink'], ['steak', 'steak'], ['vingt', 'cash-card'], ['carte', 'cash-card'], ['espèces', 'cash-card'], ['ticket', 'receipt'], ['addition', 'okay']],
    };
    for (const lang of LANGS) {
      const p = planOf(lang);
      const order = p.turns.map((t) => t.id);
      for (const s of walk(p, (t) => [t.options.find((o) => o.id !== t.correct)!.id, t.correct]).states) {
        const sc = nsScreen(p, s);
        if (sc.kind === 'result') continue;
        const at = sc.kind === 'scene-end' ? order.indexOf(p.turns.filter((t) => t.scene === sc.scene.id).at(-1)!.id) + 0.5 : order.indexOf(sc.turn.id);
        const words = ` ${textOf(draw(p, s)).replace(/'/g, ' ')} `;
        for (const [w, first] of FACT[lang]) if (at < order.indexOf(first)) expect(words.includes(` ${w} `), `${lang} "${w}" before ${first} (at ${order[Math.floor(at)]})`).toBe(false);
      }
    }
  });
  it('47–48. the steak is hidden until served, and the third moment is never labelled a problem in advance: 🍽️ Meal → ⚠️ Problem only from the steak on', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const steak = reach(p, 'steak');
      for (const s of walk(p).states) {
        const third = nsProgress(p, s).find((x) => x.id === 'meal')!;
        const before = s.phase === 'scenes' && (s.cursor < 7 || (s.cursor === 6 && s.beat !== 'ask'));
        const html = draw(p, s);
        if (before) {
          expect([third.icon, third.label?.en], `${lang} ${s.cursor} ${s.beat}`).toEqual(['🍽️', 'Meal']);
          expect(html, `${lang} ${s.cursor}`).not.toMatch(/⚠️|Problem|בעיה/);
          expect(html).not.toContain('images/mission22/wrong-meal.jpg');
        }
      }
      expect(nsProgress(p, steak).find((x) => x.id === 'meal')).toMatchObject({ state: 'current', icon: '⚠️' });
      expect(draw(p, steak)).toContain('⚠️');
      expect(draw(p, steak)).toContain('images/mission22/wrong-meal.jpg');
    }
  });
  it('64. the answers are on screen with the line — nothing waits for the audio', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p).states) {
        const sc = nsScreen(p, s);
        if (sc.kind !== 'ask') continue;
        const html = draw(p, s);
        for (const o of sc.options) expect(html, `${lang} ${sc.turn.id}`).toContain(`data-option="${o.id}"`);
      }
    }
  });
  it('83. READY assets resolve: neutral ride/dinner/pay; wrong meal only at the served-steak scene', () => {
    const DATA = ['🍝', '🥩', '🍖', '💧', '🚰', '🧾', '💳', '💶', '💵', '🪙', '⚠️', '🍷', '🥤'];
    for (const lang of LANGS) for (const sc of planOf(lang).scenes) {
      expect(DATA, `${lang} ${sc.id}`).not.toContain(sc.art.emoji);
      expect(sc.art.image).toBeTruthy();
      expect(existsSync(fileURLToPath(new URL(`../../../public/${sc.art.image}`, import.meta.url)))).toBe(true);
      if (sc.veil) expect(DATA).not.toContain(sc.veil.icon);
    }
    for (const lang of LANGS) expect(planOf(lang).scenes.map((s) => s.art.image)).toEqual(['images/mission29/taxi-evening.jpg', 'images/mission15/waiter.jpg', 'images/mission22/wrong-meal.jpg', 'images/mission15/waiter.jpg']);
    expect(SCENES.map((s) => s.art)).toEqual(['🚕', '🍴', '🍴', '🍴']);
    expect(SCENES.map((s) => s.icon)).toEqual(['🚕', '🍴', '⚠️', '👛']);
  });
});

/* ── recovery ─────────────────────────────────────────────────────────────────────────────────── */

describe('RECOVERY — light, never a lesson (58–60)', () => {
  const p = planOf('fr');
  it('59. a first miss: the SAME line again, slowly — still written, still not translated, the answers stay', () => {
    let s = startNoSubtitles();
    s = respond(p, s, 'from-israel');
    const sc = nsScreen(p, s);
    expect([s.misses, sc.kind]).toEqual([1, 'ask']);
    expect(nsSpeech(sc)).toEqual({ text: p.turns[0]!.line.en, rate: SLOW_RATE });
    expect(SLOW_RATE).toBeLessThan(NORMAL_RATE);
    const html = draw(p, s);
    expect(has(html, p.turns[0]!.line.en)).toBe(true);
    expect(has(html, p.turns[0]!.line.he)).toBe(false);
    expect(html).toContain('🐢');
    expect(html).not.toContain('data-rescue');
  });
  it('58. a second miss: ONE line\'s meaning — this line only, closed by the next; never a card, a rule or a lesson', () => {
    for (const lang of LANGS) {
      const pl = planOf(lang);
      for (const t of pl.turns) {
        const wrong = t.options.find((o) => o.id !== t.correct)!.id;
        let s = reach(pl, t.id);
        s = respond(pl, respond(pl, s, wrong), wrong);
        expect([s.misses, rescueOpen(s)], `${lang} ${t.id}`).toEqual([RESCUE_AFTER, true]);
        const html = draw(pl, s);
        const meaning = t.line.tr ?? { he: t.line.he, en: t.line.en };
        expect([meaning.he!, meaning.en!].some((m) => has(html, m)), `${lang} ${t.id}`).toBe(true);
        expect(html).not.toMatch(GRAMMAR);
        // The next line starts closed.
        const next = proceed(pl, respond(pl, s, t.correct));
        if (nsScreen(pl, next).kind === 'ask') expect(draw(pl, next), `${lang} ${t.id} → next`).not.toContain('data-rescue');
      }
    }
  });
  it('replay: the same line, at the pace it is at — unlimited, and it changes nothing', () => {
    const s = startNoSubtitles();
    for (let i = 0; i < 20; i++) expect(replayOf(nsScreen(p, s))).toEqual({ text: p.turns[0]!.line.en, rate: NORMAL_RATE });
    expect(s).toEqual(startNoSubtitles());
  });
  it('60–61. recovery, wrappers, wrong options, the cue and the closing lines create NO prior: what Mission 30 may assume is exactly what Mission 29 could', () => {
    for (const lang of LANGS) {
      expect([...after(lang).words].sort(), lang).toEqual([...prior(lang).words].sort());
      expect(after(lang).concepts, lang).toEqual(prior(lang).concepts);
      expect(missionWalk(day(lang)).taught, lang).toEqual([]);
    }
    expect(MISSION_CONCEPTS[29]).toBeUndefined();
    expect(after('es').words.has('ciudad')).toBe(false);
    expect(after('en').words.has('patience')).toBe(false);
    expect(after('es').words.has('paciencia')).toBe(false);
  });
});

/* ── the cue and the audio ───────────────────────────────────────────────────────────────────── */

describe('"Later…" and AUDIO (49–51, 63, 65–66)', () => {
  it('49–51. "Later…" is shown on the payment\'s first turn — never spoken, never an interaction, never learned', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns.filter((t) => t.cue).map((t) => [t.id, t.cue])).toEqual([['okay', { he: 'מאוחר יותר…', en: 'Later…' }]]);
      for (const s of walk(p).states) { const sp = nsSpeech(nsScreen(p, s)); if (sp) expect(sp.text, lang).not.toMatch(/Later|Plus tard|Más tarde|מאוחר/); }
      expect(draw(p, reach(p, 'okay'))).toContain('data-cue');
      expect(p.turns, lang).toHaveLength(13); // the cue added no decision
      expect(after(lang).words.has('later'), lang).toBe(prior(lang).words.has('later'));
    }
  });
  it('63, 65–66. the line plays as its screen appears; answering speaks the learner\'s line (cancelling the other); one `speak` for everything', () => {
    const p = planOf('es');
    expect(nsSpeech(nsScreen(p, startNoSubtitles()))).toEqual({ text: p.turns[0]!.line.en, rate: NORMAL_RATE });
    expect(nsSpeech(nsScreen(p, respond(p, startNoSubtitles(), 'address')))).toEqual({ text: 'A esta dirección, por favor.', rate: NORMAL_RATE });
    const src = readFileSync(fileURLToPath(new URL('./NoSubtitlesStep.tsx', import.meta.url)), 'utf8');
    expect(src).toContain('const said = speakL(line.text, line.rate); // never awaited by the screen');
    expect(src).not.toMatch(/speechSynthesis|new Audio|await speakL/);
    expect(readFileSync(fileURLToPath(new URL('../../shared/audio/tts.ts', import.meta.url)), 'utf8')).toContain('if (synth.speaking || synth.pending) synth.cancel();');
  });
});

/* ── wrong options ────────────────────────────────────────────────────────────────────────────── */

describe('WRONG OPTIONS — prior, clearly wrong for this intent, never a line that would also work (54–57)', () => {
  /** Lines that WOULD also fit a turn — never offered there as wrong. */
  const ALSO_FITS: Record<string, string[]> = {
    'where-to': ['first-time'], 'first-time': ['yes-please'], 'here-okay': ['address', 'first-time', 'yes-please', 'thats-all'],
    table: [], order: ['water'], drink: ['thats-all'], 'anything-else': ['water', 'pasta'],
    steak: ['i-ordered', 'pasta'], 'what-ordered': ['pasta', 'water'], 'right-one': ['thats-all'],
    okay: ['delicious', 'yes-please'], 'cash-card': [], receipt: ['thats-all', 'delicious-bill'],
  };
  it('54. every wrong option is a verified-prior line the learner can use', () => {
    for (const lang of LANGS) for (const t of planOf(lang).turns) for (const o of t.options.filter((x) => x.id !== t.correct)) expect(prepared(lang, o.text), `${lang} ${t.id}: ${o.text}`).toBe(true);
  });
  it('55–56. a different intent every time, and none of the lines that would also work', () => {
    for (const lang of LANGS) for (const t of planOf(lang).turns) {
      for (const o of t.options.filter((x) => x.id !== t.correct)) expect(o.intent, `${lang} ${t.id}: ${o.text}`).not.toBe(t.asks);
      expect(t.options.map((o) => o.id).filter((id) => ALSO_FITS[t.id]!.includes(id)), `${lang} ${t.id}`).toEqual([]);
      expect(new Set(t.options.map((o) => o.intent)).size, `${lang} ${t.id}`).toBe(t.options.length);
    }
  });
  it('a wrong option never tells what is still to come: it is a line the evening already used, or one with no fact of the evening', () => {
    const p = planOf('en');
    const NO_FACT = ['from-israel', 'yes-please', 'delicious', 'how-much'];
    p.turns.forEach((t, i) => {
      const used = new Set(p.turns.slice(0, i).map((x) => x.correct));
      for (const o of t.options.filter((x) => x.id !== t.correct)) expect(used.has(o.id) || NO_FACT.includes(o.id), `${t.id}: ${o.id}`).toBe(true);
    });
  });
  it('57. one disruption only — the wrong dish: no declined card, no full restaurant, no wrong address, no missing receipt', () => {
    for (const lang of LANGS) {
      const text = JSON.stringify(planOf(lang));
      expect(text, lang).not.toMatch(/declined|refusée|rechazada|full tonight|\bcomplet\b|\bcompleto\b|wrong address|mauvaise adresse|dirección equivocada|no receipt|charged twice|wallet|portefeuille|cartera|police|policía|doctor|médecin|médico/i);
      expect(planOf(lang).turns.filter((t) => t.asks === 'complaint'), lang).toHaveLength(1);
    }
  });
});

/* ── result ───────────────────────────────────────────────────────────────────────────────────── */

describe('PROGRESS and RESULT — never a number (67–73)', () => {
  it('67. the strip is 🚕 → 🍴 → 🍽️/⚠️ → 👛 → ✅, each done / current / next', () => {
    const p = planOf('en');
    const w = walk(p);
    expect(nsProgress(p, w.states[0]!).map((x) => `${x.icon}:${x.state}`).join(' ')).toBe('🚕:current 🍴:next 🍽️:next 👛:next ✅:next');
    expect(nsProgress(p, w.states.at(-1)!).map((x) => `${x.icon}:${x.state}`).join(' ')).toBe('🚕:done 🍴:done ⚠️:done 👛:done ✅:done');
  });
  it('68–72. no score, XP, streak, percentage, stars or timer — anywhere on screen', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p, (t) => [t.options.find((o) => o.id !== t.correct)!.id, t.correct]).states) expect(decode(draw(p, s)).replace(/<[^>]+>/g, ' '), `${lang} ${s.phase} ${s.beat}`).not.toMatch(SCOREBOARD);
    }
    expect(readFileSync(fileURLToPath(new URL('./NoSubtitlesStep.tsx', import.meta.url)), 'utf8')).not.toMatch(/setInterval|Date\.now|performance\.now/);
  });
  it('73. ✅ EVENING COMPLETE — you handled the ride, dinner, a problem and payment ✓ (misses or not)', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect([p.copy.resultTitle.en, p.copy.resultBody.en]).toEqual(['✅ EVENING COMPLETE', 'You handled the whole evening yourself:']);
      expect(p.scenes.map((s) => s.understood.en)).toEqual(['The ride', 'Dinner', 'A problem — sorted', 'Payment']);
      for (const pick of [(t: NsTurn) => [t.correct], (t: NsTurn) => [t.options.find((o) => o.id !== t.correct)!.id, t.correct]]) {
        const html = decode(draw(p, walk(p, pick).states.at(-1)!));
        expect([p.copy.resultTitle.he!, p.copy.resultTitle.en!].some((x) => html.includes(x)), lang).toBe(true);
        expect((html.match(/city-outcome">✓</g) ?? []).length).toBe(4);
      }
    }
  });
});

/* ── scope, video, manifest ───────────────────────────────────────────────────────────────────── */

describe('SCOPE, VIDEO and MANIFEST (77–82)', () => {
  const manifest = (): string => readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION29_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
  it('77. Missions 01–28 are byte-for-byte unchanged (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 28)).toEqual({ en: '684a514f', es: 'e04c1d57', fr: '4f6226dc' });
  });
  it('78. Mission 30 is byte-for-byte unchanged by this pass (re-pinned after Mission 30\'s own pass since: mission30.test.ts)', () => {
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 30 re-pinned after its own pass (mission30.test.ts).
  });
  it('79. video: the standard resolver ({lang}_29.mp4) decides — none released, so the step is skipped; never offered before or during the evening', () => {
    const none: VideoManifest = { en: [], es: [], fr: [] };
    const one: VideoManifest = { en: [29], es: [29], fr: [29] };
    for (const lang of LANGS) {
      const d = day(lang);
      expect(missionVideo(lang, d.day, none, '/'), lang).toBeUndefined();
      expect(missionVideo(lang, d.day, one, '/')?.src, lang).toBe(`/videos/${lang}/${lang}_29.mp4`);
      expect(JSON.stringify(d), lang).not.toMatch(/\.mp4/);
      expect(d.steps.findIndex((s) => s.kind === 'video'), lang).toBeGreaterThan(d.steps.findIndex((s) => s.kind === 'rehearsal'));
      expect([hidesConversation(d), isPerformance(d)], lang).toEqual([true, true]);
      for (let i = 0; i < d.steps.length; i++) expect(practiceReplay({ hasVideo: false, hasConversation: false, stepKind: d.steps[i]!.kind, index: i }), lang).toBeNull();
      expect(missionPhases(d).hasLearn, lang).toBe(false);
    }
  });
  it('80. the unrelated {lang}_26.mp4 files are NOT in the repository, and no Mission 29 video is either', () => {
    const root = fileURLToPath(new URL('../../../../../', import.meta.url));
    if (!existsSync(`${root}.git`)) return;
    const tracked = execFileSync('git', ['ls-files', 'apps/web/public/videos'], { cwd: root, encoding: 'utf8' });
    expect(tracked).not.toMatch(/_26\.mp4/);
    expect(tracked).not.toMatch(/_29\.mp4/);
  });
  it('81–82. the asset manifest exists, is marked READY, and keeps the slots minimal: taxi + restaurant, one prop', () => {
    const doc = manifest();
    expect(doc).toContain('READY');
    expect(doc).toContain('Visuals provide CONTEXT, never ANSWER DATA.');
    expect([...doc.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1])).toEqual(['taxi-evening', 'restaurant-evening', 'wrong-meal', 'evening-progress']);
  });
  it('the line each moment ends on is the brief\'s closing line — heard and read, never answered', () => {
    expect(SCENES.map((s) => s.closing.t[0])).toEqual([LINE.lovelyEvening.t[0], LINE.comingUp.t[0], LINE.patience.t[0], LINE.hereYouGo.t[0]]);
    for (const lang of LANGS) for (const sc of planOf(lang).scenes) for (const t of planOf(lang).turns) expect(t.line.en).not.toBe(sc.closing.en);
  });
});
