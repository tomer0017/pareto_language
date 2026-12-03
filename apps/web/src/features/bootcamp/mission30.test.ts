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
import { M30_CONCEPTS, type M30Class } from './mission30Coverage.js';
import { hidesConversation, isAdaptiveCheckpoint, isPerformance, missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import { MISSION_CONCEPTS, learnedBefore, missionContent, missionWalk, senseWords, teachingEncounters } from './priorLearning.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { travelReadiness } from './readiness.js';
import { READY_FINALE, SCENES, TURNS } from './core/completeDay.js';
import { isFirstCompletion, journeyTally } from './finale.js';
import {
  NORMAL_RATE, RESCUE_AFTER, SLOW_RATE, nsProgress, nsScreen, nsSpeech, proceed, replayOf, rescueOpen, respond, startNoSubtitles,
  type NoSubtitlesPlan, type NsState, type NsTurn,
} from './noSubtitles.js';
import type { BootcampDayContent, BootcampStep, Finale } from './types.js';
import type { VideoManifest } from '../videos/videoConvention.js';
import type * as ViewModule from './NoSubtitlesStep.js';
import type * as FinaleModule from './FinaleView.js';
import type * as StoreModule from './bootcampStore.js';

/**
 * Mission 30 — A Complete Day Abroad Alone: the CAPSTONE of the Core 30. ONE day: 🌅 START THE DAY (2) → 🚕 GET AROUND
 * (3) → 🍽️ EAT & FIX IT (5) → 🌆 A REAL CONVERSATION (7) → 🌙 END THE DAY (2) → ✅ YOU'RE READY. Nineteen decisions,
 * nothing taught, no No Help, no Quick Mix, no second final. The line is WRITTEN (never translated before the answer); a
 * miss is said again slowly, a second miss shows that one line's meaning. Three acknowledgements play by themselves —
 * never a decision, never a tap. The strict prior audit (learnedBefore(lang, 30)) needed NO canonical change: every word
 * of the day was met before, and the duration answer is Mission 21's own line. Numbered tests follow the brief (1–90).
 */
const LANGS = ['en', 'es', 'fr'] as const;
type Lang = CoverageLang;
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const day = (lang: Lang, n = 30): BootcampDayContent => missionContent(lang, n);
type RS = Extract<BootcampStep, { kind: 'rehearsal' }>;
const planOf = (lang: Lang): NoSubtitlesPlan => day(lang).steps.find((s): s is RS => s.kind === 'rehearsal')!.plan;
const finaleOf = (lang: Lang): Finale => day(lang).steps.flatMap((s) => (s.kind === 'summary' && s.finale ? [s.finale] : []))[0]!;
const memo = new Map<string, ReturnType<typeof learnedBefore>>();
const learned = (lang: Lang, n: number) => { const k = `${lang}:${n}`; if (!memo.has(k)) memo.set(k, learnedBefore(lang, n)); return memo.get(k)!; };
const prior = (lang: Lang) => learned(lang, 30);
const after = (lang: Lang) => learned(lang, 31);
const newWords = (lang: Lang, text: string): string[] => senseWords(text, lang).filter((w) => !prior(lang).words.has(w));
const prepared = (lang: Lang, chunk: string): boolean => prior(lang).knowsChunk(chunk) || newWords(lang, chunk).length === 0;
const turnOf = (p: NoSubtitlesPlan, id: string): NsTurn => p.turns.find((t) => t.id === id)!;
const correctOf = (t: NsTurn) => t.options.find((o) => o.id === t.correct)!;
const GRAMMAR = /grammar|tense|pronoun|conjugat|\bmodal|imperative|adjective|\bverbs?\b|\bnoun\b|preposition|syntax|remember this|today you will learn|דקדוק|זמן עבר|זמן עתיד|כינוי|ציווי|נטייה|הטיה|פועל|שם עצם|שם תואר|מילת יחס|היום תלמד/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|accuracy|\bstars?\b|\blevel|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות|דיוק|כוכבים|רמה/i;
const FLUENCY = /fluent|fluency|master|native|speak (english|french|spanish|the language)|you know (english|french|spanish)|שוטף|שליטה|שולט|דובר|יודע (אנגלית|צרפתית|ספרדית)/i;
const SCENE_IDS = ['fin-morning', 'fin-taxi', 'fin-lunch', 'fin-chat', 'fin-evening'];
const ORDER = ['key', 'need', 'where-to', 'how-long', 'here-okay', 'reservation', 'order', 'onions', 'what-ordered', 'okay', 'and-you', 'today', 'liked', 'next', 'how-long-there', 'too-far', 'ask-back', 'room', 'how-was-day'];

/** The canonical day — compared EXACTLY (computed on the pre-pass tree: the audit changed NO line). */
const LOCKED: Record<Lang, string[][]> = {
  en: [
    ["NPC: Good morning! Do you have your key?", "YOU: Yes, I have my key.", "NPC: Good. Do you need anything?", "YOU: Do you have a map?", "NPC: Here you go. Have a great day!"],
    ["NPC: Hello! Where to?", "YOU: To this address, please.", "NPC: How long are you here for?", "YOU: For two weeks.", "NPC: It's about fifteen euros. There's a lot of traffic right now.", "YOU: Okay, thank you.", "NPC: …We are almost there. Is here okay?", "YOU: Stop here, please. Keep the change.", "NPC: Thank you very much! Enjoy your day!"],
    ["NPC: Hello! Do you have a reservation?", "YOU: No — a table for two, please.", "NPC: Are you ready to order?", "YOU: I'll have the chicken, without onions, please.", "NPC: Here's your chicken — with onions!", "YOU: This isn't what I ordered.", "NPC: Oh no, I'm so sorry! What did you order?", "YOU: The chicken. No onions, please.", "NPC: Of course — I'll bring the right one right away.", "YOU: No problem, thank you.", "NPC: Is everything okay?", "YOU: Yes, that was delicious! The bill, please.", "NPC: So glad you enjoyed it. Here you are. Thank you!"],
    ["NPC: Hi! I'm from here. And you?", "YOU: I'm from Israel.", "NPC: Nice! What did you do today?", "YOU: I went to the old town.", "NPC: Did you like it?", "YOU: Yes, it was great!", "NPC: So, where are you going next?", "YOU: I'm going to Vietnam.", "NPC: Wow! How long will you be there?", "YOU: I'll be there for two weeks.", "NPC: Really? I think Vietnam is too far.", "YOU: I don't think so.", "NPC: Ha! That's true.", "YOU: And you? Where are you going next?", "NPC: Me? I'm going home. Have a great trip!"],
    ["NPC: Good evening! Is everything okay with your room? And breakfast tomorrow — is seven okay for you?", "YOU: Yes, thank you.", "NPC: Perfect. And how was your day?", "YOU: It was good.", "NPC: So glad! Good night.", "YOU: Thank you. Good night!", "NPC: See you tomorrow!"],
  ],
  es: [
    ["NPC: ¡Buenos días! ¿Tiene su llave?", "YOU: Sí, tengo mi llave.", "NPC: Muy bien. ¿Necesita algo?", "YOU: ¿Tiene un mapa?", "NPC: Aquí tiene. ¡Que tenga un buen día!"],
    ["NPC: ¡Hola! ¿A dónde va?", "YOU: A esta dirección, por favor.", "NPC: ¿Cuánto tiempo está aquí?", "YOU: Dos semanas.", "NPC: Son unos quince euros. Hay mucho tráfico ahora mismo.", "YOU: De acuerdo, gracias.", "NPC: …Ya casi llegamos. ¿Aquí está bien?", "YOU: Pare aquí, por favor. Quédese con el cambio.", "NPC: ¡Muchas gracias! ¡Que tenga un buen día!"],
    ["NPC: ¡Hola! ¿Tiene reserva?", "YOU: No — una mesa para dos, por favor.", "NPC: ¿Están listos para pedir?", "YOU: Voy a tomar el pollo, sin cebolla, por favor.", "NPC: Aquí tiene su pollo — ¡con cebolla!", "YOU: Esto no es lo que pedí.", "NPC: ¡Ay, lo siento muchísimo! ¿Qué pidió?", "YOU: El pollo. Sin cebolla, por favor.", "NPC: Claro — le traigo el correcto enseguida.", "YOU: No pasa nada, gracias.", "NPC: ¿Va todo bien?", "YOU: ¡Sí, estaba delicioso! La cuenta, por favor.", "NPC: Me alegro de que les gustara. Aquí tienen. ¡Gracias!"],
    ["NPC: ¡Hola! Soy de aquí. ¿Y tú?", "YOU: Soy de Israel.", "NPC: ¡Qué bien! ¿Qué hiciste hoy?", "YOU: Fui al casco antiguo.", "NPC: ¿Te gustó?", "YOU: ¡Sí, estuvo genial!", "NPC: Bueno, ¿a dónde vas después?", "YOU: Voy a Vietnam.", "NPC: ¡Guau! ¿Cuánto tiempo vas a estar allí?", "YOU: Voy a estar allí dos semanas.", "NPC: ¿De verdad? Yo creo que Vietnam está muy lejos.", "YOU: No lo creo.", "NPC: ¡Ja! Es verdad.", "YOU: ¿Y tú? ¿A dónde vas después?", "NPC: ¿Yo? Me voy a casa. ¡Buen viaje!"],
    ["NPC: ¡Buenas noches! ¿Va todo bien con su habitación? ¿Y el desayuno mañana — a las siete está bien?", "YOU: Sí, gracias.", "NPC: Perfecto. ¿Y cómo estuvo su día?", "YOU: Estuvo bien.", "NPC: ¡Me alegro! Buenas noches.", "YOU: Gracias. ¡Buenas noches!", "NPC: ¡Nos vemos mañana!"],
  ],
  fr: [
    ["NPC: Bonjour ! Vous avez votre clé ?", "YOU: Oui, j’ai ma clé.", "NPC: Très bien. Vous avez besoin de quelque chose ?", "YOU: Vous avez une carte ?", "NPC: Tenez. Bonne journée !"],
    ["NPC: Bonjour ! Où allez-vous ?", "YOU: À cette adresse, s’il vous plaît.", "NPC: Vous êtes ici pour combien de temps ?", "YOU: Pour deux semaines.", "NPC: C’est environ quinze euros. Il y a beaucoup de circulation en ce moment.", "YOU: D’accord, merci.", "NPC: …On est presque arrivés. Ici, ça va ?", "YOU: Arrêtez-vous ici, s’il vous plaît. Gardez la monnaie.", "NPC: Merci beaucoup ! Bonne journée !"],
    ["NPC: Bonjour ! Vous avez une réservation ?", "YOU: Non — une table pour deux, s’il vous plaît.", "NPC: Vous êtes prêts à commander ?", "YOU: Je vais prendre le poulet, sans oignons, s’il vous plaît.", "NPC: Voici votre poulet — avec des oignons !", "YOU: Ce n’est pas ce que j’ai commandé.", "NPC: Oh non, je suis vraiment désolé ! Qu’avez-vous commandé ?", "YOU: Le poulet. Sans oignons, s’il vous plaît.", "NPC: Bien sûr — je vous apporte le bon tout de suite.", "YOU: Pas de problème, merci.", "NPC: Tout va bien ?", "YOU: Oui, c’était délicieux ! L’addition, s’il vous plaît.", "NPC: Ravi que ça vous ait plu. Voici. Merci !"],
    ["NPC: Salut ! Je suis d’ici. Et toi ?", "YOU: Je viens d’Israël.", "NPC: Sympa ! Tu as fait quoi aujourd’hui ?", "YOU: Je suis allé dans la vieille ville.", "NPC: Tu as aimé ?", "YOU: Oui, c’était super !", "NPC: Alors, tu vas où après ?", "YOU: Je vais au Vietnam.", "NPC: Waouh ! Tu restes combien de temps ?", "YOU: Je vais rester deux semaines.", "NPC: Vraiment ? Moi, je pense que le Vietnam, c’est trop loin.", "YOU: Je ne crois pas.", "NPC: Ha ! C’est vrai.", "YOU: Et toi ? Tu vas où après ?", "NPC: Moi ? Je rentre chez moi. Bon voyage !"],
    ["NPC: Bonsoir ! Tout va bien avec votre chambre ? Et le petit-déjeuner demain — sept heures, ça va ?", "YOU: Oui, merci.", "NPC: Parfait. Et c’était comment, votre journée ?", "YOU: C’était bien.", "NPC: Ravi ! Bonne nuit.", "YOU: Merci. Bonne nuit !", "NPC: À demain !"],
  ],
};
const HEBREW = [
  ["בוקר טוב! יש לך את המפתח?", "כן, יש לי את המפתח.", "יופי. אתה צריך משהו?", "יש לך מפה?", "בבקשה. שיהיה יום מעולה!"],
  ["שלום! לאן?", "לכתובת הזאת, בבקשה.", "לכמה זמן אתה כאן?", "לשבועיים.", "זה בערך חמישה עשר יורו. יש הרבה פקקים עכשיו.", "בסדר, תודה.", "…כמעט הגענו. כאן זה בסדר?", "עצור כאן, בבקשה. תשאיר את העודף.", "תודה רבה! שיהיה יום נעים!"],
  ["שלום! יש לכם הזמנה?", "לא — שולחן לשניים, בבקשה.", "מוכנים להזמין?", "אני אקח את העוף, בלי בצל, בבקשה.", "הנה העוף שלך — עם בצל!", "זה לא מה שהזמנתי.", "אוי לא, אני מצטער מאוד! מה הזמנת?", "את העוף. בלי בצל, בבקשה.", "כמובן — אביא את הנכון מיד.", "אין בעיה, תודה.", "הכל בסדר?", "כן, היה טעים מאוד! החשבון, בבקשה.", "שמח שנהניתם. בבקשה. תודה!"],
  ["היי! אני מכאן. ואתה?", "אני מישראל.", "יפה! מה עשית היום?", "הלכתי לעיר העתיקה.", "אהבת?", "כן, היה מעולה!", "אז לאן אתה נוסע אחרי זה?", "אני נוסע לווייטנאם.", "וואו! כמה זמן תהיה שם?", "אני אהיה שם שבועיים.", "באמת? אני חושב שווייטנאם רחוקה מדי.", "לא נראה לי.", "חה! זה נכון.", "ואתה? לאן אתה נוסע אחרי זה?", "אני? אני חוזר הביתה. נסיעה טובה!"],
  ["ערב טוב! הכל בסדר עם החדר? וארוחת הבוקר מחר — שבע מתאים לך?", "כן, תודה.", "מצוין. ואיך היה היום שלך?", "היה טוב.", "שמח לשמוע! לילה טוב.", "תודה. לילה טוב!", "נתראה מחר!"],
];
const script = (lang: Lang): string[][] => SCENE_IDS.map((id) => cinematicTranscript(day(lang).dialogues[id]!).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`));
const ACKS: Record<Lang, string[]> = {
  en: ['Okay, thank you.', 'No problem, thank you.', 'Thank you. Good night!'],
  es: ['De acuerdo, gracias.', 'No pasa nada, gracias.', 'Gracias. ¡Buenas noches!'],
  fr: ['D’accord, merci.', 'Pas de problème, merci.', 'Merci. Bonne nuit !'],
};

/** The day as played: every decision answered by `pick`; the lines that play by themselves (`said`, `aside`, `ack`)
 *  move on with no tap; each moment's end is one Continue — the last one hands off to ✅ YOU'RE READY. */
function walk(plan: NoSubtitlesPlan, pick: (t: NsTurn, s: NsState) => string[] = (t) => [t.correct]): { states: NsState[]; taps: number; answers: number; continues: number; free: number } {
  let s = startNoSubtitles();
  const states = [s];
  let answers = 0;
  let continues = 0;
  let free = 0;
  for (let guard = 0; guard < 800 && s.phase !== 'result'; guard++) {
    const screen = nsScreen(plan, s);
    if (screen.kind === 'ask') for (const id of pick(screen.turn, s)) { answers++; s = respond(plan, s, id); states.push(s); }
    else if (screen.kind === 'scene-end') { continues++; s = proceed(plan, s); states.push(s); }
    else { free++; s = proceed(plan, s); states.push(s); }
  }
  return { states, taps: answers + continues, answers, continues, free };
}
const missFirst = (t: NsTurn): string[] => [t.options.find((o) => o.id !== t.correct)!.id, t.correct];
function reach(p: NoSubtitlesPlan, id: string): NsState {
  let s = startNoSubtitles();
  for (let guard = 0; guard < 300; guard++) {
    const sc = nsScreen(p, s);
    if (sc.kind === 'ask' && sc.turn.id === id) return s;
    s = sc.kind === 'ask' ? respond(p, s, sc.turn.correct) : proceed(p, s);
  }
  throw new Error(`no line ${id}`);
}
/** Where a state sits in the day: the decision's index, plus how far its beat is past the question. */
const BEAT = { ask: 0, said: 0.1, aside: 0.3, ack: 0.4, 'scene-end': 0.5 } as const;
function where(p: NoSubtitlesPlan, s: NsState): number {
  const sc = nsScreen(p, s);
  if (sc.kind === 'result') return Infinity;
  const id = sc.kind === 'scene-end' ? p.turns.filter((t) => t.scene === sc.scene.id).at(-1)!.id : sc.turn.id;
  return ORDER.indexOf(id) + BEAT[sc.kind];
}
const at = (id: string, beat: keyof typeof BEAT = 'ask'): number => ORDER.indexOf(id) + BEAT[beat];
const decode = (html: string): string => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const textOf = (html: string): string => plain(decode(html).replace(/<[^>]+>/g, ' '));
const has = (html: string, text: string): boolean => textOf(html).includes(` ${plain(text).trim()} `);

const disk = new Map<string, string>();
let view: typeof ViewModule;
let finaleView: typeof FinaleModule;
let store: typeof StoreModule;
beforeAll(async () => {
  vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
  view = await import('./NoSubtitlesStep.js');
  finaleView = await import('./FinaleView.js');
  store = await import('./bootcampStore.js');
});
const draw = (p: NoSubtitlesPlan, s: NsState): string => renderToStaticMarkup(createElement(view.NoSubtitlesView, { plan: p, state: s, onChange: () => undefined, onDone: () => undefined }));
const noop = (): void => undefined;
const drawFinale = (f: Finale, tally: { done: number; total: number; complete: boolean }, celebrate = true): string =>
  renderToStaticMarkup(createElement(finaleView.FinaleView, { finale: f, tally, celebrate, confetti: createElement('div', { className: 'confetti' }), onBack: noop, onHome: noop, onReplay: noop }));
const ALL = { done: 30, total: 30, complete: true };
const src = (path: string): string => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

/* ── place, shape and budget ──────────────────────────────────────────────────────────────────── */

describe('ONE day, the last mission (1–18, 51–52, 81–82)', () => {
  it('1. Mission 30 is the final mission of the current Core 30 journey', () => {
    expect(BOOTCAMP_PLAN).toHaveLength(30);
    expect(BOOTCAMP_PLAN.at(-1)!.id).toBe('complete-day-abroad');
    expect(missionNumber(BOOTCAMP_PLAN.at(-1)!.day)).toBe(30);
    expect(BOOTCAMP_PLAN.at(-2)!.id).toBe('dress-rehearsal');
    for (const lang of LANGS) expect(Object.keys(MISSIONS_BY_LANG[lang]!), lang).toHaveLength(30);
  });
  it('2. "Mission 30: A Complete Day Abroad Alone" — ONE short opening card that previews no fact and no problem', () => {
    for (const lang of LANGS) {
      const talk = day(lang).steps[0]!;
      if (talk.kind !== 'talk') throw new Error('no opening card');
      expect([talk.title.en, talk.title.he], lang).toEqual(['Mission 30: A Complete Day Abroad Alone', 'משימה 30: יום שלם לבד בחו״ל']);
      expect([talk.icon, talk.body.map((b) => b.en), talk.cta?.en], lang).toEqual(['🎖️', ['A whole day, morning to night — on your own.'], 'Start the day']);
      expect(JSON.stringify(talk), lang).not.toMatch(/onion|chicken|map|vietnam|old town|traffic|fifteen|breakfast|seven|problem|wrong|mistake|בצל|עוף|מפה|וייטנאם|בעיה|טעות|תקלה/i);
    }
    expect(coachFor(day('en').steps, 0, 'complete-day-abroad')!.line.en).toBe('This is the day. A whole day, alone.');
    expect(coachFor(day('en').steps, 1, 'complete-day-abroad')).toBeNull();
    // The map card no longer announces "a meal that goes wrong" (or the old "moment I did not catch").
    expect(JSON.stringify(BOOTCAMP_PLAN.at(-1)!.objective)).not.toMatch(/wrong|problem|did not catch|משתבש|בעיה|לא הבנתי/i);
  });
  it('3–4. five moments, in order — 🌅 morning → 🚕 taxi → 🍽️ meal → 🌆 conversation → 🌙 night', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.scenes.map((s) => `${s.icon} ${s.id}`), lang).toEqual(['🌅 morning', '🚕 taxi', '🍽️ meal', '🌆 chat', '🌙 night']);
      expect(Object.keys(day(lang).dialogues), lang).toEqual(SCENE_IDS);
      expect(p.turns.map((t) => t.id), lang).toEqual(ORDER);
    }
  });
  it('5–11. exactly 19 meaningful decisions (ceiling 20): 2 · 3 · 5 · 7 · 2 — every one a real choice', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns, lang).toHaveLength(19);
      expect(p.turns.length + p.mix.length).toBeLessThanOrEqual(20);
      expect(p.scenes.map((s) => p.turns.filter((t) => t.scene === s.id).length), lang).toEqual([2, 3, 5, 7, 2]);
      for (const t of p.turns) {
        expect(t.options.length, `${lang} ${t.id}`).toBeGreaterThanOrEqual(2);
        expect(t.options.filter((o) => o.id === t.correct), `${lang} ${t.id}`).toHaveLength(1);
      }
    }
  });
  it('12–18. a capstone, not a lesson: no Prime, deck, grammar, builder, No Help, Quick Mix or extra final — one day, then ✅ YOU\'RE READY', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.map((s) => s.kind), lang).toEqual(['talk', 'rehearsal', 'video', 'summary']);
      expect(teachingEncounters(d), lang).toEqual([]);
      expect(d.steps.some((s) => ['prime', 'swipe', 'tool', 'replies', 'quiz', 'sentenceBuilder', 'swap', 'matchPairs', 'ambush', 'dialogue', 'receipt'].includes(s.kind)), lang).toBe(false);
      expect(planOf(lang).mix, lang).toEqual([]);
      expect(d.steps.filter((s) => s.kind === 'summary'), lang).toHaveLength(1);
      expect(JSON.stringify(d.steps), lang).not.toMatch(/no help|quick mix|another day|final test|בלי עזרה|מיקס/i);
      expect(isAdaptiveCheckpoint(d), lang).toBe(false);
    }
  });
  it('14. zero grammar — nothing the learner reads names a rule or says "remember this"', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const copy = [...Object.values(p.copy), ...p.scenes.flatMap((s) => [s.label, s.understood]), ...p.turns.flatMap((t) => (t.cue ? [t.cue] : [])), finaleOf(lang).title, finaleOf(lang).body, ...finaleOf(lang).moments.map((m) => m.label)].flatMap((x) => [x?.he ?? '', x?.en ?? '']);
      const talk = day(lang).steps[0]!;
      if (talk.kind === 'talk') copy.push(...[talk.title, ...talk.body, talk.cta].flatMap((x) => [x?.he ?? '', x?.en ?? '']));
      expect(copy.join(' | '), lang).not.toMatch(GRAMMAR);
    }
  });
  it('51–52. ONE continuous day: one light tap between moments, never an intro screen — and the last moment ends straight into the finale', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.handoff, lang).toBe(true);
      const w = walk(p);
      const beats = w.states.map((s) => s.beat);
      expect(new Set(beats), lang).toEqual(new Set(['ask', 'said', 'aside', 'ack', 'scene-end']));
      expect(w.continues, lang).toBe(5);
      for (let i = 1; i < w.states.length; i++) if (w.states[i - 1]!.beat === 'scene-end' && w.states[i]!.phase !== 'result') expect(w.states[i]!.beat, lang).toBe('ask');
      // The last moment's Continue: no result screen of its own — the view hands off to the mission's finale.
      expect(w.states.at(-1)!.phase).toBe('result');
      expect(draw(p, w.states.at(-1)!), lang).not.toMatch(/ns-result|data-understood/);
    }
    expect(src('./NoSubtitlesStep.tsx')).toContain("if (plan.handoff && after.phase === 'result') { onDone(); return; }");
  });
  it('81. measured on the model of the screens: 1 + 19 + 5 = 25 clean taps to ✅ YOU\'RE READY (preferred ≤ 28, ceiling 32); replay never counts', () => {
    for (const lang of LANGS) {
      const w = walk(planOf(lang));
      expect([w.answers, w.continues, w.free], lang).toEqual([19, 5, 19 + 3 + 3]); // 19 said lines + 3 asides + 3 acknowledgements play by themselves
      expect(1 + w.taps, lang).toBe(25);
      expect(1 + w.taps).toBeLessThanOrEqual(28);
      const miss = walk(planOf(lang), missFirst);
      expect(1 + miss.taps, lang).toBe(25 + 19);
    }
  });
  it('82. EN / ES / FR parity — the same moments, decisions, options, intents, answers and acknowledgements; each language in its own words', () => {
    const shape = (p: NoSubtitlesPlan) => [p.id, p.subtitles, p.handoff, p.scenes.map((s) => [s.id, s.icon, s.veil ?? null, s.art, s.cast, s.label, s.understood]), p.turns.map((t) => [t.id, t.scene, t.asks, t.correct, t.cue ?? null, Boolean(t.wrapper), Boolean(t.aside), t.options.map((o) => [o.id, o.intent, o.itemId.slice(3)])]), p.copy];
    for (const lang of ['es', 'fr'] as const) {
      expect(shape(planOf(lang)), lang).toEqual(shape(planOf('en')));
      expect(finaleOf(lang), lang).toEqual(finaleOf('en'));
      planOf(lang).turns.forEach((t, i) => {
        const en = planOf('en').turns[i]!;
        expect(t.line.en, `${lang} ${t.id}`).not.toBe(en.line.en);
        expect([t.line.tr?.en, t.line.he], `${lang} ${t.id}`).toEqual([en.line.en, en.line.he]);
      });
    }
  });
});

/* ── the dialogue: locked ─────────────────────────────────────────────────────────────────────── */

describe('the canonical day — locked, no change needed (83)', () => {
  it('83. the day is exactly the canonical Mission 30 dialogue, in every language (and the Hebrew support) — the audit changed NO line', () => {
    for (const lang of LANGS) expect(script(lang), lang).toEqual(LOCKED[lang]);
    expect(SCENE_IDS.map((id) => cinematicTranscript(day('en').dialogues[id]!).map((l) => l.he))).toEqual(HEBREW);
    // The decisions are those lines, in order: each turn's line is followed by its answer.
    for (const lang of LANGS) {
      const flat = LOCKED[lang].flat();
      planOf(lang).turns.forEach((t) => {
        const i = flat.indexOf(`NPC: ${t.line.en}`);
        expect(i, `${lang} ${t.id}`).toBeGreaterThanOrEqual(0);
        expect(flat[i + 1], `${lang} ${t.id}`).toBe(`YOU: ${correctOf(t).text}`);
        if (t.aside) expect([flat[i + 2], flat[i + 3]], `${lang} ${t.id}`).toEqual([`NPC: ${t.aside.line.en}`, `YOU: ${t.aside.reply}`]);
      });
    }
  });
});

/* ── the strict prior audit ──────────────────────────────────────────────────────────────────── */

describe('STRICT PRIOR AUDIT — learnedBefore(lang, 30), per language (19–42)', () => {
  // 20–38: the learner's lines (and the parts the brief names) — learned whole, or every part learned.
  const SAID: [string, string, Record<Lang, string[]>][] = [
    ['20', 'Yes, I have my key.', { en: ['Yes, I have my key.'], es: ['Sí, tengo mi llave.'], fr: ['Oui, j’ai ma clé.'] }],
    ['21', 'Do you have a map?', { en: ['Do you have a map?'], es: ['¿Tiene un mapa?'], fr: ['Vous avez une carte ?'] }],
    ['22', 'To this address, please.', { en: ['To this address, please.'], es: ['A esta dirección, por favor.'], fr: ['À cette adresse, s’il vous plaît.'] }],
    ['23', 'For two weeks.', { en: ['For two weeks.'], es: ['Dos semanas.'], fr: ['Pour deux semaines.'] }],
    ['24', 'Stop here, please.', { en: ['Stop here, please.'], es: ['Pare aquí, por favor.'], fr: ['Arrêtez-vous ici, s’il vous plaît.'] }],
    ['25', 'Keep the change.', { en: ['Keep the change.'], es: ['Quédese con el cambio.'], fr: ['Gardez la monnaie.'] }],
    ['26', 'No — a table for two, please.', { en: ['No — a table for two, please.'], es: ['No — una mesa para dos, por favor.'], fr: ['Non — une table pour deux, s’il vous plaît.'] }],
    ['27', "I'll have the chicken, without onions, please.", { en: ["I'll have the chicken, without onions, please."], es: ['Voy a tomar el pollo, sin cebolla, por favor.'], fr: ['Je vais prendre le poulet, sans oignons, s’il vous plaît.'] }],
    ['28', "This isn't what I ordered.", { en: ["This isn't what I ordered."], es: ['Esto no es lo que pedí.'], fr: ['Ce n’est pas ce que j’ai commandé.'] }],
    // EN "No onions" is never one taught chunk: it is Mission 03's "Milk, no sugar." pattern with Mission 14's "onions".
    ['29', 'The chicken. No onions, please.', { en: ['The chicken', 'no sugar', 'onions', 'please'], es: ['El pollo', 'Sin cebolla, por favor.'], fr: ['Le poulet', 'Sans oignons, s’il vous plaît.'] }],
    ['30', 'Yes, that was delicious! The bill, please.', { en: ['Yes, that was delicious! The bill, please.'], es: ['¡Sí, estaba delicioso! La cuenta, por favor.'], fr: ['Oui, c’était délicieux ! L’addition, s’il vous plaît.'] }],
    ['31', "I'm from Israel.", { en: ["I'm from Israel."], es: ['Soy de Israel.'], fr: ['Je viens d’Israël.'] }],
    ['32', 'I went to the old town.', { en: ['I went to the old town.'], es: ['Fui al casco antiguo.'], fr: ['Je suis allé dans la vieille ville.'] }],
    ['33', 'Yes, it was great!', { en: ['Yes, it was great!'], es: ['¡Sí, estuvo genial!'], fr: ['Oui, c’était super !'] }],
    ['34', "I'm going to Vietnam.", { en: ["I'm going to Vietnam."], es: ['Voy a Vietnam.'], fr: ['Je vais au Vietnam.'] }],
    ['36', "I don't think so.", { en: ["I don't think so."], es: ['No lo creo.'], fr: ['Je ne crois pas.'] }],
    ['37', 'And you? Where are you going next?', { en: ['And you? Where are you going next?'], es: ['¿Y tú? ¿A dónde vas después?'], fr: ['Et toi ? Tu vas où après ?'] }],
    ['38', 'Yes, thank you. · It was good.', { en: ['Yes', 'thank you', 'It was good.'], es: ['Sí', 'gracias', 'Estuvo bien.'], fr: ['Oui', 'merci', 'C’était bien.'] }],
  ];
  for (const [n, name, parts] of SAID) {
    it(`${n}. "${name}" — fair: learned as a chunk${parts.en.length > 1 ? ', or every part of it' : ''} before Mission 30, in every language`, () => {
      for (const lang of LANGS) for (const part of parts[lang]) expect(prior(lang).knowsChunk(part), `${lang} ${part}`).toBe(true);
    });
  }
  it('19. every line the learner says (and every line offered) is a sentence of Missions 01–29 (same id) — said as taught, or wrapped around it; nothing new is produced', () => {
    for (const lang of LANGS) {
      const earlier = new Map(BOOTCAMP_PLAN.slice(0, 29).flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items).map((i) => [i.id, i.text]));
      for (const t of planOf(lang).turns) for (const o of t.options) {
        expect(earlier.has(o.itemId), `${lang} ${o.itemId}`).toBe(true);
        expect(prepared(lang, o.text), `${lang} ${o.text}`).toBe(true);
        expect(newWords(lang, o.text), `${lang} ${o.text}`).toEqual([]);
        expect(o.text === earlier.get(o.itemId) || hasChunk(o.text, earlier.get(o.itemId)!), `${lang} ${o.text}`).toBe(true);
      }
      for (const it of day(lang).items) expect(earlier.get(it.id), `${lang} ${it.id}`).toBe(it.text);
    }
  });
  it('25. Keep the change — a covered Mission 07 chunk in every language, used as is (said after "Stop here, please.")', () => {
    const keep = { en: 'Keep the change.', es: 'Quédese con el cambio.', fr: 'Gardez la monnaie.' } as const;
    for (const lang of LANGS) {
      expect(prior(lang).concepts.some((c) => c.id === 'm07:keep-change' && plain(c.chunk) === plain(keep[lang])), lang).toBe(true);
      expect(correctOf(turnOf(planOf(lang), 'here-okay')).text.endsWith(keep[lang]), lang).toBe(true);
    }
  });
  it('27, 29. the onions — AUDITED in every language: "chicken", "without onions", "no onions" and "with onions" are all prior; nothing about onions is taught here', () => {
    const ONIONS: Record<Lang, { chicken: string; without: string; no: string; noFrom: string[]; with: string }> = {
      // EN "No onions" = transfer: "no" + a food, as in Mission 03's "Milk, no sugar.", with Mission 14's "onions".
      en: { chicken: 'the chicken', without: 'without onions', no: 'No onions', noFrom: ['no sugar', 'onions'], with: 'with onions' },
      es: { chicken: 'el pollo', without: 'sin cebolla', no: 'Sin cebolla', noFrom: ['Sin cebolla'], with: 'con cebolla' },
      fr: { chicken: 'le poulet', without: 'sans oignons', no: 'Sans oignons', noFrom: ['Sans oignons'], with: 'avec des oignons' },
    };
    for (const lang of LANGS) {
      const o = ONIONS[lang];
      for (const chunk of [o.chicken, o.without, ...o.noFrom]) expect(prior(lang).knowsChunk(chunk), `${lang} ${chunk}`).toBe(true);
      expect(newWords(lang, o.no), `${lang} ${o.no}`).toEqual([]);
      // The order is Mission 14's own sentence, learned whole — never wrapped.
      expect(correctOf(turnOf(planOf(lang), 'order')).itemId, lang).toBe(`${lang}.phrase.rest.chicken-no-onions`);
      expect(prior(lang).knowsChunk(correctOf(turnOf(planOf(lang), 'order')).text), lang).toBe(true);
      // "with onions" is transfer: never one taught chunk, but every word met with its meaning before.
      expect(newWords(lang, o.with), `${lang} ${o.with}`).toEqual([]);
      expect(turnOf(planOf(lang), 'onions').core, lang).toBe(o.with);
      expect(hasChunk(correctOf(turnOf(planOf(lang), 'order')).text, o.without), lang).toBe(true);
      expect(hasChunk(correctOf(turnOf(planOf(lang), 'what-ordered')).text, o.no), lang).toBe(true);
      expect(teachingEncounters(day(lang)), lang).toEqual([]);
    }
  });
  it('35. the duration answer is EXACTLY Mission 21\'s line in every language (same id, same wording) — no newer ES / FR formulation', () => {
    const M21 = { en: "I'll be there for two weeks.", es: 'Voy a estar allí dos semanas.', fr: 'Je vais rester deux semaines.' } as const;
    for (const lang of LANGS) {
      const taught = missionContent(lang, 21).items.find((i) => i.id === `${lang}.phrase.future.ill-be-there`)!;
      const said = correctOf(turnOf(planOf(lang), 'how-long-there'));
      expect([said.itemId, said.text], lang).toEqual([taught.id, taught.text]);
      expect(said.text, lang).toBe(M21[lang]);
      expect(prior(lang).knowsChunk(said.text), lang).toBe(true);
      expect(JSON.stringify(planOf(lang)), lang).not.toMatch(/quedarme|je serai là|je vais être|I will be there/i);
    }
  });
  it('41. every answer-driving line: the part that decides it is verified prior — and every word of every line the learner hears was met before', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const t of p.turns) {
        expect(hasChunk(t.line.en, t.core), `${lang} ${t.id}: ${t.core}`).toBe(true);
        expect(prepared(lang, t.core), `${lang} ${t.id}: ${t.core}`).toBe(true);
        expect(newWords(lang, t.line.en), `${lang} ${t.id}`).toEqual([]);
        for (const o of t.options) if (t.wrapper) expect(hasChunk(o.text, t.wrapper), `${lang} ${o.text}`).toBe(false);
        if (t.aside) expect([...newWords(lang, t.aside.line.en), ...newWords(lang, t.aside.reply)], `${lang} ${t.id} aside`).toEqual([]);
      }
      for (const s of p.scenes) expect(newWords(lang, s.closing.en), `${lang} ${s.id} closing`).toEqual([]);
    }
  });
  it('41. the brief\'s answer-driving meanings, one by one: key · anything · where to · how long · here okay · reservation · order · what did you order · everything okay · and you · today · like it · next · how long there · too far · room & breakfast · your day', () => {
    const ASKED: [string, NsTurn['asks']][] = [
      ['key', 'key'], ['need', 'request'], ['where-to', 'address'], ['how-long', 'duration'], ['here-okay', 'stop'], ['reservation', 'table'], ['order', 'order'], ['onions', 'complaint'],
      ['what-ordered', 'what-ordered'], ['okay', 'finish'], ['and-you', 'origin'], ['today', 'past'], ['liked', 'liked'], ['next', 'next-place'], ['how-long-there', 'stay'],
      ['too-far', 'opinion'], ['ask-back', 'ask-back'], ['room', 'confirm'], ['how-was-day', 'how-was'],
    ];
    expect(ASKED.map(([id]) => id)).toEqual(ORDER);
    for (const lang of LANGS) for (const [id, intent] of ASKED) {
      const t = turnOf(planOf(lang), id);
      expect([t.asks, correctOf(t).intent], `${lang} ${id}`).toEqual([intent, intent]);
      expect(t.options.filter((o) => o.intent === t.asks), `${lang} ${id}`).toHaveLength(1);
    }
    // The dense evening line: both questions — the room, and breakfast tomorrow at seven — decide the one answer.
    for (const [lang, room, seven] of [['en', 'your room', 'is seven okay'], ['es', 'su habitación', 'a las siete está bien'], ['fr', 'votre chambre', 'sept heures, ça va']] as const) {
      const core = turnOf(planOf(lang), 'room').core;
      expect([hasChunk(core, room), hasChunk(core, seven), prepared(lang, core)], lang).toEqual([true, true, true]);
    }
  });
  it('42. "traffic" stays context: in the line before an acknowledgement, never a core, an option or a question — and no new prior', () => {
    const TRAFFIC = { en: 'traffic', es: 'tráfico', fr: 'circulation' } as const;
    for (const lang of LANGS) {
      const p = planOf(lang);
      const w = TRAFFIC[lang];
      expect(p.turns.filter((t) => t.aside && hasChunk(t.aside.line.en, w)).map((t) => t.id), lang).toEqual(['how-long']);
      expect(p.turns.some((t) => hasChunk(t.line.en, w) || hasChunk(t.core, w) || t.options.some((o) => hasChunk(o.text, w))), lang).toBe(false);
      expect(after(lang).words.has(w), lang).toBe(prior(lang).words.has(w));
    }
  });
});

/* ── the acknowledgements ─────────────────────────────────────────────────────────────────────── */

describe('ACKNOWLEDGEMENTS — part of the story, never a decision (39–40)', () => {
  it('39. "Okay, thank you." · "No problem, thank you." · "Thank you. Good night!" play by themselves — no choice, no tap, no screen of their own', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns.filter((t) => t.aside).map((t) => [t.id, t.aside!.reply]), lang).toEqual([['how-long', ACKS[lang][0]], ['what-ordered', ACKS[lang][1]], ['how-was-day', ACKS[lang][2]]]);
      for (const t of p.turns) for (const o of t.options) expect(ACKS[lang].includes(o.text), `${lang} ${t.id}: ${o.text}`).toBe(false);
      const w = walk(p);
      expect(w.states.filter((s) => s.beat === 'aside').length, lang).toBe(3);
      expect(w.states.filter((s) => s.beat === 'ack').length, lang).toBe(3);
      for (const s of w.states.filter((x) => x.beat === 'aside' || x.beat === 'ack')) {
        const html = draw(p, s);
        expect(html, `${lang} ${s.cursor} ${s.beat}`).not.toMatch(/data-option|btn-primary|btn-reply/);
        expect(has(html, nsScreen(p, s).kind === 'aside' || nsScreen(p, s).kind === 'ack' ? (nsScreen(p, s) as { aside: { line: { en: string } } }).aside.line.en : ''), lang).toBe(true);
        expect(replayOf(nsScreen(p, s)), lang).toBeNull();
        if (s.beat === 'ack') expect(has(html, p.turns[s.cursor]!.aside!.reply), lang).toBe(true);
      }
      // A miss never lands on an acknowledgement: a wrong pick changes only the decision's own recovery.
      for (const t of p.turns.filter((x) => x.aside)) expect(respond(p, reach(p, t.id), t.options.find((o) => o.id !== t.correct)!.id).beat).toBe('ask');
    }
  });
  it('40. the acknowledgements create no new prior: already-known language, and nothing is learned from hearing them', () => {
    for (const lang of LANGS) {
      for (const a of ACKS[lang]) expect(newWords(lang, a), `${lang} ${a}`).toEqual([]);
      expect(prior(lang).knowsChunk(ACKS[lang][0]!), lang).toBe(true);
      expect([...after(lang).words].sort(), lang).toEqual([...prior(lang).words].sort());
    }
  });
  it('they are heard in order — the other person, then the learner — and only once each line has been said (never overlapping)', () => {
    const p = planOf('fr');
    let s = reach(p, 'how-long');
    s = respond(p, s, 'two-weeks');
    expect(nsSpeech(nsScreen(p, s))).toEqual({ text: 'Pour deux semaines.', rate: NORMAL_RATE });
    s = proceed(p, s);
    expect(nsSpeech(nsScreen(p, s))).toEqual({ text: 'C’est environ quinze euros. Il y a beaucoup de circulation en ce moment.', rate: NORMAL_RATE });
    s = proceed(p, s);
    expect(nsSpeech(nsScreen(p, s))).toEqual({ text: 'D’accord, merci.', rate: NORMAL_RATE });
    s = proceed(p, s);
    expect([nsScreen(p, s).kind, s.cursor]).toEqual(['ask', ORDER.indexOf('here-okay')]);
    expect(src('./NoSubtitlesStep.tsx')).toContain("if (screen.kind !== 'said' && screen.kind !== 'aside' && screen.kind !== 'ack') return;");
  });
});

/* ── coverage ─────────────────────────────────────────────────────────────────────────────────── */

describe('COVERAGE — computed, never taken from the table (62–63)', () => {
  /** A pause ("…We are almost there") is not part of a word. */
  const inLine = (line: string, chunk: string): boolean => hasChunk(line.replace(/…/g, ' '), chunk);
  const classify = (lang: Lang, chunk: string): M30Class | 'UNACCOUNTED' => {
    const p = planOf(lang);
    if (p.turns.some((t) => plain(t.core) === plain(chunk))) return 'prior-answer';
    const ix = p.turns.flatMap((t) => t.options).findIndex((o) => o.text === chunk);
    if (ix >= 0) {
      // Learned whole in every language, or — in at least one — only part by part.
      const whole = LANGS.every((l) => prior(l).knowsChunk(planOf(l).turns.flatMap((t) => t.options)[ix]!.text));
      return whole ? 'prior-production' : 'transferable';
    }
    if (p.turns.some((t) => t.aside?.reply === chunk)) return 'acknowledgement';
    if (p.turns.some((t) => inLine(t.line.en, chunk))) return 'wrapper';
    if (p.scenes.some((s) => inLine(s.closing.en, chunk)) || p.turns.some((t) => t.aside && inLine(t.aside.line.en, chunk))) return 'context';
    return 'UNACCOUNTED';
  };
  it('62. every chunk is accounted for and its class computed — production · answer-driving · transferable · wrapper · context · acknowledgement; nothing TAUGHT HERE', () => {
    for (const lang of LANGS) for (const c of M30_CONCEPTS) expect(classify(lang, c.chunk[lang]), `${lang} ${c.id}: ${c.chunk[lang]}`).toBe(c.cls);
    expect(new Set(M30_CONCEPTS.map((c) => c.cls))).toEqual(new Set(['prior-production', 'prior-answer', 'transferable', 'wrapper', 'context', 'acknowledgement']));
  });
  it('the table covers the plan: every core, every option and every acknowledgement is in it; every transferable line is prepared word by word', () => {
    for (const lang of LANGS) {
      const listed = new Set(M30_CONCEPTS.map((c) => plain(c.chunk[lang])));
      for (const t of planOf(lang).turns) {
        expect(listed.has(plain(t.core)), `${lang} core ${t.core}`).toBe(true);
        for (const o of t.options) expect(listed.has(plain(o.text)), `${lang} option ${o.text}`).toBe(true);
        if (t.aside) expect(listed.has(plain(t.aside.reply)), `${lang} ack ${t.aside.reply}`).toBe(true);
      }
      for (const c of M30_CONCEPTS.filter((x) => x.cls === 'transferable' || x.cls === 'acknowledgement')) expect(newWords(lang, c.chunk[lang]), `${lang} ${c.id}`).toEqual([]);
    }
  });
  it('63. Mission 30 adds NO guaranteed language: what is learned after it is exactly what was learned before it', () => {
    for (const lang of LANGS) {
      expect([...after(lang).words].sort(), lang).toEqual([...prior(lang).words].sort());
      expect(after(lang).concepts, lang).toEqual(prior(lang).concepts);
      expect(missionWalk(day(lang)).taught, lang).toEqual([]);
    }
    expect(MISSION_CONCEPTS[30]).toBeUndefined();
  });
});

/* ── what is on screen ────────────────────────────────────────────────────────────────────────── */

describe('ON SCREEN — written, never translated; no fact before its moment (43–47, 64, 78)', () => {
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
  it('43–47. no fact before its moment — the onions problem, the map, the fare, the traffic, the chicken, the old town, Vietnam, two weeks, breakfast at seven, the bill — clean path and miss path', () => {
    const FACT: Record<Lang, [string, number][]> = {
      en: [['with onions', at('onions')], ['onions', at('order')], ['chicken', at('order')], ['map', at('need')], ['fifteen', at('how-long', 'aside')], ['euros', at('how-long', 'aside')], ['traffic', at('how-long', 'aside')], ['old town', at('today')], ['vietnam', at('next')], ['two weeks', at('how-long')], ['breakfast', at('room')], ['seven', at('room')], ['bill', at('okay')]],
      es: [['con cebolla', at('onions')], ['cebolla', at('order')], ['pollo', at('order')], ['mapa', at('need')], ['quince', at('how-long', 'aside')], ['euros', at('how-long', 'aside')], ['tráfico', at('how-long', 'aside')], ['casco antiguo', at('today')], ['vietnam', at('next')], ['dos semanas', at('how-long')], ['desayuno', at('room')], ['siete', at('room')], ['cuenta', at('okay')]],
      fr: [['avec des oignons', at('onions')], ['oignons', at('order')], ['poulet', at('order')], ['carte', at('need')], ['quinze', at('how-long', 'aside')], ['euros', at('how-long', 'aside')], ['circulation', at('how-long', 'aside')], ['vieille ville', at('today')], ['vietnam', at('next')], ['deux semaines', at('how-long')], ['petit déjeuner', at('room')], ['sept', at('room')], ['addition', at('okay')]],
    };
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const pick of [undefined, missFirst, (t: NsTurn) => [...t.options.filter((o) => o.id !== t.correct).map((o) => o.id), ...t.options.filter((o) => o.id !== t.correct).map((o) => o.id), t.correct]]) {
        for (const s of walk(p, pick).states) {
          const pos = where(p, s);
          const words = ` ${textOf(draw(p, s)).replace(/'/g, ' ')} `;
          for (const [w, first] of FACT[lang]) if (pos < first) expect(words.includes(` ${w} `), `${lang} "${w}" before its moment (at ${pos})`).toBe(false);
        }
      }
    }
  });
  it('43. the onion problem is never announced: no ⚠️, no "problem" and no changed stage — the meal stays a neutral 🍽️ before and after the dish', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p, missFirst).states) {
        const html = draw(p, s);
        expect(html, `${lang} ${s.cursor} ${s.beat}`).not.toContain('⚠️');
        const meal = nsProgress(p, s).find((x) => x.id === 'meal')!;
        expect([meal.icon, meal.label?.en], lang).toEqual(['🍽️', 'Meal']);
        if (where(p, s) < at('onions')) expect(textOf(html), `${lang} ${s.cursor}`).not.toMatch(/problem|wrong|mistake|בעיה|טעות|תקלה/);
      }
      expect(p.scenes.every((s) => !s.veil), lang).toBe(true);
    }
  });
  it('78. the answers are on screen with the line — nothing waits for the audio', () => {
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
  it('64. the timeline is 🌅 → 🚕 → 🍽️ → 🌆 → 🌙 and nothing else — no ✅ stage, no number, no percentage; done moments get ✓', () => {
    const p = planOf('en');
    const w = walk(p);
    expect(nsProgress(p, w.states[0]!).map((x) => `${x.icon}:${x.state}`).join(' ')).toBe('🌅:current 🚕:next 🍽️:next 🌆:next 🌙:next');
    expect(nsProgress(p, w.states.at(-2)!).map((x) => `${x.icon}:${x.state}`).join(' ')).toBe('🌅:done 🚕:done 🍽️:done 🌆:done 🌙:done');
    expect(nsProgress(p, w.states.at(-1)!).every((x) => x.state === 'done')).toBe(true);
    for (const lang of LANGS) for (const s of walk(planOf(lang)).states) {
      const stages = nsProgress(planOf(lang), s);
      expect(stages.map((x) => x.id), lang).toEqual(['morning', 'taxi', 'meal', 'chat', 'night']);
      for (const x of stages) expect(`${x.icon} ${x.label?.en ?? ''} ${x.label?.he ?? ''}`, lang).not.toMatch(/\d|%/);
      const route = /<ol class="city-route ns-route"[\s\S]*?<\/ol>/.exec(draw(planOf(lang), s))?.[0] ?? '';
      expect(textOf(route), lang).not.toMatch(/\d|%/);
      expect(route, lang).toContain('data-finish="handoff"'); // five equal moments — none clipped at phone width (styles.css)
    }
  });
  it('the pictures carry place and time of day, never data: hotel, taxi, restaurant, city — no map, dish, onions, money, flag or clock', () => {
    const DATA = ['🗺️', '🍗', '🧅', '🥗', '💶', '💵', '🧾', '💳', '🚦', '🇻🇳', '🏯', '⏰', '🕖', '🍳', '☕', '⚠️'];
    for (const lang of LANGS) for (const sc of planOf(lang).scenes) {
      expect(DATA, `${lang} ${sc.id}`).not.toContain(sc.art.emoji);
      expect(DATA).not.toContain(sc.icon);
      expect(sc.art.image).toBeTruthy();
      expect(existsSync(fileURLToPath(new URL(`../../../public/${sc.art.image}`, import.meta.url)))).toBe(true);
      expect(sc.art.image).not.toContain('wrong-meal');
    }
    expect(SCENES.map((s) => s.art)).toEqual(['🏨', '🚕', '🍴', '🌆', '🏨']);
  });
});

/* ── "Later…" ─────────────────────────────────────────────────────────────────────────────────── */

describe('"Later…" (48–50)', () => {
  it('48–50. "Later…" is shown before "Is everything okay?" — never spoken, never a decision, never learned', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns.filter((t) => t.cue).map((t) => [t.id, t.cue])).toEqual([['okay', { he: 'מאוחר יותר…', en: 'Later…' }]]);
      for (const pick of [undefined, missFirst]) for (const s of walk(p, pick).states) { const sp = nsSpeech(nsScreen(p, s)); if (sp) expect(sp.text, lang).not.toMatch(/Later|Plus tard|Más tarde|מאוחר/); }
      expect(draw(p, reach(p, 'okay'))).toContain('data-cue');
      expect(p.turns, lang).toHaveLength(19); // the cue added no decision
      expect(after(lang).words.has('later'), lang).toBe(prior(lang).words.has('later'));
    }
  });
});

/* ── recovery ─────────────────────────────────────────────────────────────────────────────────── */

describe('RECOVERY — light, local, never a lesson (53–56)', () => {
  it('54. a first miss: the SAME line again, slowly — still written, still not translated, the answers stay', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      let s = startNoSubtitles();
      s = respond(p, s, 'reservation');
      const sc = nsScreen(p, s);
      expect([s.misses, sc.kind], lang).toEqual([1, 'ask']);
      expect(nsSpeech(sc), lang).toEqual({ text: p.turns[0]!.line.en, rate: SLOW_RATE });
      expect(SLOW_RATE).toBeLessThan(NORMAL_RATE);
      const html = draw(p, s);
      expect(has(html, p.turns[0]!.line.en)).toBe(true);
      expect(has(html, p.turns[0]!.line.he)).toBe(false);
      expect(html).toContain('🐢');
      expect(html).not.toContain('data-rescue');
    }
  });
  it('53, 55. a second miss: ONE line\'s meaning — this line only, closed by the next; never a card, a rule or a lesson', () => {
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
        expect(textOf(html)).not.toMatch(GRAMMAR);
        let next = proceed(pl, respond(pl, s, t.correct));
        while (nsScreen(pl, next).kind === 'aside' || nsScreen(pl, next).kind === 'ack') next = proceed(pl, next);
        if (nsScreen(pl, next).kind === 'ask') expect(draw(pl, next), `${lang} ${t.id} → next`).not.toContain('data-rescue');
      }
    }
  });
  it('56. recovery creates no prior — and teaches nothing: no teaching encounter, no card, the walk teaches nothing', () => {
    for (const lang of LANGS) {
      expect(teachingEncounters(day(lang)), lang).toEqual([]);
      expect(missionWalk(day(lang)).taught, lang).toEqual([]);
      expect([...after(lang).words].sort(), lang).toEqual([...prior(lang).words].sort());
    }
  });
  it('replay: the same line, at the pace it is at — unlimited, and it changes nothing', () => {
    const p = planOf('es');
    const s = startNoSubtitles();
    for (let i = 0; i < 20; i++) expect(replayOf(nsScreen(p, s))).toEqual({ text: p.turns[0]!.line.en, rate: NORMAL_RATE });
    expect(s).toEqual(startNoSubtitles());
  });
});

/* ── wrong options ────────────────────────────────────────────────────────────────────────────── */

describe('WRONG OPTIONS — prior, clearly wrong for this intent, never a line that would also work (57–61)', () => {
  /** Lines that WOULD also fit a decision — never offered there as wrong. */
  const ALSO_FITS: Record<string, string[]> = {
    key: [], need: ['yes-thanks'], 'where-to': ['at-hotel'], 'how-long': ['there-two-weeks'], 'here-okay': ['address', 'at-hotel', 'yes-thanks'],
    reservation: ['reservation'], order: ['no-onions'], onions: ['no-onions', 'chicken'], 'what-ordered': ['chicken'],
    okay: ['delicious', 'yes-thanks', 'it-was-good', 'it-was-great'], 'and-you': [], today: [], liked: ['it-was-good'], next: ['after-that'],
    'how-long-there': ['two-weeks'], 'too-far': [], 'ask-back': [], room: ['dont-think-so'], 'how-was-day': ['it-was-great'],
  };
  it('57. every wrong option is a verified-prior line the learner can use — never new vocabulary', () => {
    for (const lang of LANGS) for (const t of planOf(lang).turns) for (const o of t.options.filter((x) => x.id !== t.correct)) {
      expect(prior(lang).knowsChunk(o.text), `${lang} ${t.id}: ${o.text}`).toBe(true);
      expect(newWords(lang, o.text), `${lang} ${t.id}: ${o.text}`).toEqual([]);
    }
  });
  it('58. a different intent every time, and none of the lines that would also work', () => {
    expect(Object.keys(ALSO_FITS)).toEqual(ORDER);
    for (const lang of LANGS) for (const t of planOf(lang).turns) {
      for (const o of t.options.filter((x) => x.id !== t.correct)) expect(o.intent, `${lang} ${t.id}: ${o.text}`).not.toBe(t.asks);
      expect(t.options.map((o) => o.id).filter((id) => ALSO_FITS[t.id]!.includes(id)), `${lang} ${t.id}`).toEqual([]);
      expect(new Set(t.options.map((o) => o.intent)).size, `${lang} ${t.id}`).toBe(t.options.length);
    }
  });
  it('59. two options where only one wrong line is fair — three only where two are: never three forced', () => {
    const p = planOf('en');
    expect(p.turns.filter((t) => t.options.length === 2).length).toBe(18);
    expect(p.turns.filter((t) => t.options.length === 3).map((t) => t.id)).toEqual(['okay']);
    expect(Math.max(...p.turns.map((t) => t.options.length))).toBe(3);
  });
  it('a wrong option never tells what is still to come: a line the day already used, or one with no fact of the day', () => {
    const p = planOf('en');
    const NO_FACT = ['reservation', 'i-know', 'one-ticket', 'at-hotel', 'delicious', 'hostel', 'after-that', 'tomorrow'];
    p.turns.forEach((t, i) => {
      const used = new Set(p.turns.slice(0, i).map((x) => x.correct));
      for (const o of t.options.filter((x) => x.id !== t.correct)) expect(used.has(o.id) || NO_FACT.includes(o.id), `${t.id}: ${o.id}`).toBe(true);
    });
    for (const lang of LANGS) for (const o of planOf(lang).turns.flatMap((t) => t.options).filter((x) => NO_FACT.includes(x.id))) {
      expect(` ${plain(o.text)} `, `${lang} ${o.text}`).not.toMatch(/ (map|mapa|carte|chicken|pollo|poulet|onions|cebolla|oignons|vietnam|old town|casco|vieille|two weeks|dos semanas|deux semaines|breakfast|desayuno|déjeuner|seven|siete|sept|fifteen|quince|quinze|traffic|tráfico|circulation|bill|cuenta|addition) /);
    }
  });
  it('60–61. exactly ONE problem — the onions: no taxi, traffic, reservation, payment, hotel, key, room or medical trouble anywhere else', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns.filter((t) => t.asks === 'complaint').map((t) => t.id), lang).toEqual(['onions']);
      const npcLines = [...p.turns.flatMap((t) => [t.line.en, ...(t.aside ? [t.aside.line.en] : [])]), ...p.scenes.map((s) => s.closing.en)];
      expect(npcLines.filter((l) => /with onions|avec des oignons|con cebolla/i.test(l)), lang).toHaveLength(1);
      // Outside the meal, nothing goes wrong.
      const elsewhere = [...p.turns.filter((t) => t.scene !== 'meal'), ...[]].flatMap((t) => [t.line.en, ...(t.aside ? [t.aside.line.en, t.aside.reply] : [])]).concat(p.scenes.filter((s) => s.id !== 'meal').map((s) => s.closing.en)).join(' | ');
      expect(elsewhere, lang).not.toMatch(/sorry|désolé|siento|problem|problème|problema|wrong|lost|perdu|perdido|stolen|volé|robado|police|policía|doctor|médecin|médico|hospital|hôpital|broken|cassé|roto|missing|cancel|annul|cancel|delay|retard|retraso|declined|refusée|rechazada|full|complet|completo/i);
    }
  });
});

/* ── the finale ───────────────────────────────────────────────────────────────────────────────── */

describe('✅ YOU\'RE READY — the end of the journey, never a score (65–74, 89–90)', () => {
  it('70–72. the headline, one line, and the five moments of the day — nothing else', () => {
    for (const lang of LANGS) {
      const f = finaleOf(lang);
      expect([f.title.en, f.title.he], lang).toEqual(["✅ YOU'RE READY", '✅ אתה מוכן']);
      expect([f.body.en, f.body.he], lang).toEqual(['You handled a complete day abroad on your own.', 'עברת יום שלם בחו״ל — לבד.']);
      expect(f.moments.map((m) => `${m.icon} ${m.label.en}`), lang).toEqual(['🌅 Started the day', '🚕 Got around', '🍽️ Ordered and fixed a problem', '🌆 Had a real conversation', '🌙 Finished the day']);
      expect(f, lang).toEqual(READY_FINALE);
      // The same five as the day itself — the recap is the plan's own scenes.
      expect(f.moments.map((m) => m.label), lang).toEqual(planOf(lang).scenes.map((s) => s.understood));
    }
    const html = decode(drawFinale(READY_FINALE, ALL));
    expect(html).toMatch(/<h1 class="finale-title">✅ YOU'RE READY<\/h1>/);
    expect(html).toContain('You handled a complete day abroad on your own.');
    expect((html.match(/data-moment=/g) ?? []).length).toBe(5);
  });
  it('73. "30 missions complete." — honestly: only when the whole journey is done (missions are never locked), else how many are', () => {
    const built = () => true;
    const all = BOOTCAMP_PLAN.map((m) => m.day);
    expect(journeyTally(all, built)).toEqual(ALL);
    expect(decode(drawFinale(READY_FINALE, journeyTally(all, built)))).toContain('<strong>30 missions complete.</strong>');
    const some = [...BOOTCAMP_PLAN.slice(0, 11), BOOTCAMP_PLAN.at(-1)!].map((m) => m.day);
    expect(journeyTally(some, built)).toEqual({ done: 12, total: 30, complete: false });
    const partial = decode(drawFinale(READY_FINALE, journeyTally(some, built)));
    expect(partial).toContain('12 of 30 missions complete.');
    expect(partial).not.toContain('<strong>30 missions complete.</strong>');
    expect(src('./Bootcamp.tsx')).toContain('tally={journeyTally(bc.completedDays, (m) => m.day in missions)}');
  });
  it('the finale in Hebrew: the same moment, in the app language', async () => {
    const { setUiLangDict } = await import('../../shared/i18n/strings.js');
    setUiLangDict('he');
    try {
      const html = decode(drawFinale(READY_FINALE, ALL));
      expect(html).toContain('✅ אתה מוכן');
      expect(html).toContain('30 משימות הושלמו.');
      expect(html).toContain('חזרה ל־READY');
    } finally { setUiLangDict('en'); }
  });
  it('65–69. no score, XP, streak, accuracy percentage, level, stars or timer — in the day or on the finale', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p, missFirst).states) expect(decode(draw(p, s)).replace(/<[^>]+>/g, ' '), `${lang} ${s.phase} ${s.beat}`).not.toMatch(SCOREBOARD);
    }
    for (const tally of [ALL, { done: 12, total: 30, complete: false }]) expect(textOf(drawFinale(READY_FINALE, tally))).not.toMatch(SCOREBOARD);
    // No mission-local timer anywhere (the words "score" etc. may appear only in comments saying there is none).
    for (const f of ['./NoSubtitlesStep.tsx', './FinaleView.tsx', './finale.ts']) expect(src(f), f).not.toMatch(/setInterval|Date\.now|performance\.now/);
  });
  it('74, 90. the result never claims fluency or mastery — READY earned travel confidence, not a language', () => {
    for (const lang of LANGS) {
      const f = finaleOf(lang);
      const p = planOf(lang);
      const words = [f.title, f.body, ...f.moments.map((m) => m.label), p.copy.resultTitle, p.copy.resultBody].flatMap((x) => [x.he ?? '', x.en ?? '']).join(' | ');
      expect(words, lang).not.toMatch(FLUENCY);
    }
    const meta = BOOTCAMP_PLAN.at(-1)!;
    expect([meta.objective, meta.confidenceGain, meta.feeling].flatMap((x) => [x.he, x.en]).join(' | ')).not.toMatch(FLUENCY);
    expect(textOf(drawFinale(READY_FINALE, ALL))).not.toMatch(FLUENCY);
  });
  it('89. the ending has no extra challenge: after the day only the (skipped) video and the finale — two quiet actions, no option, no next mission', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const at0 = d.steps.findIndex((s) => s.kind === 'rehearsal');
      expect(d.steps.slice(at0 + 1).map((s) => s.kind), lang).toEqual(['video', 'summary']);
      expect(planOf(lang).turns.at(-1)!.id, lang).toBe('how-was-day');
      expect(planOf(lang).scenes.at(-1)!.closing.en, lang).toBe({ en: 'See you tomorrow!', es: '¡Nos vemos mañana!', fr: 'À demain !' }[lang]);
    }
    const html = drawFinale(READY_FINALE, ALL);
    expect([...html.matchAll(/data-finale-action="([a-z]+)"/g)].map((m) => m[1])).toEqual(['home', 'replay']);
    expect(html).not.toMatch(/data-option|nextMission|Next mission|Mission 31/i);
    expect(decode(html)).toContain('Back to READY');
    expect(decode(html)).toContain('Replay the day');
  });
  it('the finale is the summary step: it records the completion with the existing progress model and celebrates only the first time', () => {
    const b = src('./Bootcamp.tsx');
    expect(b).toContain("return step?.kind === 'summary' && step.finale ? <FinaleScreen finale={step.finale} /> : <VictoryScreen />;");
    expect(b).toContain('const [first] = useState(() => day !== null && isFirstCompletion(bc.completedDays, day.day));');
    expect(b).toMatch(/bc\.completeDay\(\);\n\s+if \(first\) \{\n\s+success\(\);\n\s+completeChime\(\);/);
    expect(b).toContain('celebrate={first}');
    expect(drawFinale(READY_FINALE, ALL, true)).toContain('class="confetti"');
    expect(drawFinale(READY_FINALE, ALL, false)).not.toContain('class="confetti"');
    expect(drawFinale(READY_FINALE, ALL, false)).toContain('data-finale="again"');
  });
});

/* ── completion state ─────────────────────────────────────────────────────────────────────────── */

describe('COMPLETION — the existing progress model; it survives a reload; a replay never corrupts it (75–76)', () => {
  const m30 = BOOTCAMP_PLAN.at(-1)!.day;
  const savedKey = (): string => [...disk.keys()].find((k) => k.startsWith('ready.bootcamp.v2.'))!;
  it('75. finishing Mission 30 marks the Core 30 journey complete — derived from the missions, no flag of its own — and it survives a reload', async () => {
    const s0 = store.useBootcampStore;
    s0.setState({ completedDays: BOOTCAMP_PLAN.slice(0, 29).map((m) => m.day), activeDay: m30, index: 3, stage: 'play' });
    expect(isFirstCompletion(s0.getState().completedDays, m30)).toBe(true);
    s0.getState().completeDay();
    const saved = JSON.parse(disk.get(savedKey())!) as { completed: string[] };
    expect(saved.completed).toContain('complete-day-abroad');
    expect(Object.keys(saved).sort()).toEqual(['completed', 'receipts', 'stepIndex']); // no "course complete" flag
    // Reload: a fresh store reads the same disk.
    vi.resetModules();
    const fresh = (await import('./bootcampStore.js')).useBootcampStore.getState();
    expect(fresh.completedDays).toContain(m30);
    expect(journeyTally(fresh.completedDays, () => true)).toEqual(ALL);
    expect(travelReadiness({ completedDays: fresh.completedDays, stepIndex: fresh.stepIndex }, () => true).allDone).toBe(true);
    expect(isFirstCompletion(fresh.completedDays, m30)).toBe(false);
  });
  it('76. replaying the day keeps the completion exactly once and does not celebrate again', async () => {
    const st = (await import('./bootcampStore.js')).useBootcampStore;
    st.getState().startDay(m30);
    st.getState().restartDay();
    expect(st.getState().completedDays.filter((d) => d === m30)).toHaveLength(1);
    expect(isFirstCompletion(st.getState().completedDays, m30)).toBe(false);
    st.getState().completeDay();
    st.getState().completeDay();
    expect(st.getState().completedDays.filter((d) => d === m30)).toHaveLength(1);
    expect(journeyTally(st.getState().completedDays, () => true)).toEqual(ALL);
  });
});

/* ── audio ────────────────────────────────────────────────────────────────────────────────────── */

describe('AUDIO — immediate, interruptible, never overlapping (77, 79–80)', () => {
  it('77, 79–80. the line plays as its screen appears; answering speaks the learner\'s line (cancelling the other); one `speak` for everything', () => {
    const p = planOf('es');
    expect(nsSpeech(nsScreen(p, startNoSubtitles()))).toEqual({ text: p.turns[0]!.line.en, rate: NORMAL_RATE });
    expect(nsSpeech(nsScreen(p, respond(p, startNoSubtitles(), 'key')))).toEqual({ text: 'Sí, tengo mi llave.', rate: NORMAL_RATE });
    const view = src('./NoSubtitlesStep.tsx');
    expect(view).toContain('const said = speakL(line.text, line.rate); // never awaited by the screen');
    expect(view).toContain("void said.then((r) => { if (r !== 'interrupted') setTimeout(go, 350); });");
    expect(view).not.toMatch(/speechSynthesis|new Audio|await speakL/);
    expect(src('../../shared/audio/tts.ts')).toContain('if (synth.speaking || synth.pending) synth.cancel();');
    expect(src('./FinaleView.tsx')).not.toMatch(/speak|Audio/);
  });
});

/* ── scope, video, manifest ───────────────────────────────────────────────────────────────────── */

describe('SCOPE, VIDEO and MANIFEST (84–88)', () => {
  const manifest = (): string => src('../../../../../docs/MISSION30_ASSET_MANIFEST.md');
  it('84. Missions 01–29 are byte-for-byte unchanged (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 29)).toEqual({ en: '384e0c65', es: '6e0ea2b9', fr: 'cd5dcef4' });
  });
  it('85. video: the standard resolver ({lang}_30.mp4) decides — none released, so the step is skipped; never offered before or during the day', () => {
    const none: VideoManifest = { en: [], es: [], fr: [] };
    const one: VideoManifest = { en: [30], es: [30], fr: [30] };
    for (const lang of LANGS) {
      const d = day(lang);
      expect(missionVideo(lang, d.day, none, '/'), lang).toBeUndefined();
      expect(missionVideo(lang, d.day, one, '/')?.src, lang).toBe(`/videos/${lang}/${lang}_30.mp4`);
      expect(JSON.stringify(d), lang).not.toMatch(/\.mp4/);
      expect(d.steps.findIndex((s) => s.kind === 'video'), lang).toBeGreaterThan(d.steps.findIndex((s) => s.kind === 'rehearsal'));
      expect([hidesConversation(d), isPerformance(d)], lang).toEqual([true, true]);
      for (let i = 0; i < d.steps.length; i++) expect(practiceReplay({ hasVideo: false, hasConversation: false, stepKind: d.steps[i]!.kind, index: i }), lang).toBeNull();
      expect(missionPhases(d).hasLearn, lang).toBe(false);
    }
  });
  it('86. the unrelated {lang}_26.mp4 files are NOT in the repository, and no Mission 30 video is either', () => {
    const root = fileURLToPath(new URL('../../../../../', import.meta.url));
    if (!existsSync(`${root}.git`)) return;
    const tracked = execFileSync('git', ['ls-files', 'apps/web/public/videos'], { cwd: root, encoding: 'utf8' });
    expect(tracked).not.toMatch(/_26\.mp4/);
    expect(tracked).not.toMatch(/_30\.mp4/);
  });
  it('87–88. the asset manifest exists, is marked READY, reuses aggressively and keeps it ONE day: four slots for five moments, two props', () => {
    const doc = manifest();
    expect(doc).toContain('READY');
    expect(doc).toContain('Visuals provide LOCATION and ATMOSPHERE, never ANSWER DATA.');
    expect(doc).toMatch(/ONE day/);
    expect(doc).toMatch(/not five unrelated/);
    for (const m of ['Mission 08', 'Mission 07', 'Mission 14', 'Mission 29', 'Mission 20 / 21 / 23']) expect(doc, m).toContain(m);
    expect([...doc.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1])).toEqual(['hotel-day', 'taxi-day', 'restaurant-day', 'city-afternoon', 'day-timeline', 'ready-finale']);
  });
  it('the line each moment ends on is the canonical closing — heard and read, never answered', () => {
    expect(SCENES.map((s) => s.closing.t[0])).toEqual(['Here you go. Have a great day!', 'Thank you very much! Enjoy your day!', 'So glad you enjoyed it. Here you are. Thank you!', "Me? I'm going home. Have a great trip!", 'See you tomorrow!']);
    expect(TURNS).toHaveLength(19);
    for (const lang of LANGS) for (const sc of planOf(lang).scenes) for (const t of planOf(lang).turns) expect(t.line.en).not.toBe(sc.closing.en);
  });
});
