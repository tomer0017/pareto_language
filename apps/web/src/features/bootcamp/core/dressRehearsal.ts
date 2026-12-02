import { fromItems, itemOf, npc, spokenLine, you, type Copy, type L3, type L4, type MissionLang, type MissionSpec, type NpcLine, type SceneSpec, type SpecItem } from '../author.js';
import type { BootcampItem, BootcampStep } from '../types.js';
import type { NoSubtitlesPlan, NsIntent, NsOption, NsScene, NsTurn } from '../noSubtitles.js';
import { DAY1_ITEMS } from '../day1.js';
import { DAY2_ITEMS } from '../day2.js';
import { DAY3_ITEMS } from '../day3.js';
import { DAY4_ITEMS } from '../day4.js';
import { DAY6_ITEMS } from '../day6.js';
import { DAY12_ITEMS } from '../day12.js';
import { DAY1_FR_ITEMS } from '../fr/day1.js';
import { DAY2_FR_ITEMS } from '../fr/day2.js';
import { DAY3_FR_ITEMS } from '../fr/day3.js';
import { DAY4_FR_ITEMS } from '../fr/day4.js';
import { DAY6_FR_ITEMS } from '../fr/day6.js';
import { DAY12_FR_ITEMS } from '../fr/day12.js';
import { DAY1_ES_ITEMS } from '../es/day1.js';
import { DAY2_ES_ITEMS } from '../es/day2.js';
import { DAY3_ES_ITEMS } from '../es/day3.js';
import { DAY4_ES_ITEMS } from '../es/day4.js';
import { DAY6_ES_ITEMS } from '../es/day6.js';
import { DAY12_ES_ITEMS } from '../es/day12.js';
import { FIXING_PROBLEMS } from './fixingProblems.js';

/**
 * Dress Rehearsal: Full Evening — Mission 29. ONE continuous evening, not four lessons: 🚕 ride → 🍴 dinner → (the meal)
 * → 👛 pay → ✅ EVENING COMPLETE. Thirteen decisions (3 · 4 · 3 · 3), nothing taught before the learner acts (no card,
 * deck, grammar or builder), no separate No Help, no Quick Mix, no second final — the payment IS the final.
 * Played by one `rehearsal` step on the performance engine (`noSubtitles.ts`) with `subtitles: true`: the other person's
 * line is WRITTEN in the language being learned and never translated before the answer (Mission 29 is not Mission 28).
 *   - Every learner line is a sentence of Missions 01–28 (same id, same wording) — or two of them said together
 *     ("Stop here, please. Keep the change.") — so nothing new is produced.
 *   - Every answer-driving line has a `core` that `learnedBefore(lang, 29)` verifies. "Would you like the receipt?" and
 *     "Keep the change." are covered Mission 03 / Mission 07 chunks in all three languages (FR "ticket" = receipt). The
 *     canonical dialogue needed NO change. New words appear only in context: "how many people" (all three), ES "ciudad"
 *     (the decisive "su primera vez" is prior) and "patience / paciencia" (a scene's last line — never answered).
 *   - The one surprise is never announced: the third stage shows a neutral 🍽️ until the steak is served, then ⚠️.
 * The scenes below are the canonical record (transcript after the pass, the video). AI linguistic review completed;
 * native review still recommended.
 */
const EN: BootcampItem[] = [...DAY1_ITEMS, ...DAY2_ITEMS, ...DAY3_ITEMS, ...DAY4_ITEMS, ...DAY6_ITEMS, ...DAY12_ITEMS];
const FR: BootcampItem[] = [...DAY1_FR_ITEMS, ...DAY2_FR_ITEMS, ...DAY3_FR_ITEMS, ...DAY4_FR_ITEMS, ...DAY6_FR_ITEMS, ...DAY12_FR_ITEMS];
const ES: BootcampItem[] = [...DAY1_ES_ITEMS, ...DAY2_ES_ITEMS, ...DAY3_ES_ITEMS, ...DAY4_ES_ITEMS, ...DAY6_ES_ITEMS, ...DAY12_ES_ITEMS];
const known = (id: string): SpecItem => fromItems(id, EN, FR, ES);
const fix = (id: string): SpecItem => itemOf(FIXING_PROBLEMS, id);

/** A line the learner may say: a taught sentence (sometimes two said together), and what it does. */
interface Say { key: string; item: SpecItem; say?: L4; intent: NsIntent }

export const TO_ADDRESS: Say = { key: 'address', item: known('phrase.taxi.to-address'), intent: 'address' };
export const FIRST_TIME: Say = {
  key: 'first-time', item: known('phrase.social.first-time'), intent: 'first-time',
  say: ["Yes, it's my first time here.", 'Oui, c’est ma première fois ici.', 'Sí, es mi primera vez aquí.', 'כן, זו הפעם הראשונה שלי כאן.'],
};
export const STOP_KEEP: Say = {
  key: 'stop-keep', item: known('phrase.taxi.stop-here'), intent: 'stop',
  say: ['Stop here, please. Keep the change.', 'Arrêtez-vous ici, s’il vous plaît. Gardez la monnaie.', 'Pare aquí, por favor. Quédese con el cambio.', 'עצור כאן, בבקשה. תשאיר את העודף.'],
};
export const TABLE: Say = { key: 'table', item: known('phrase.rest.table-two'), intent: 'table' };
export const PASTA: Say = { key: 'pasta', item: known('phrase.rest.ill-have'), intent: 'order' };
export const WATER: Say = { key: 'water', item: known('phrase.rest.water'), intent: 'drink' };
export const THATS_ALL: Say = { key: 'thats-all', item: known('phrase.coffee.thats-all'), intent: 'done' };
export const NOT_ORDERED: Say = { key: 'not-ordered', item: fix('phrase.fix.not-ordered'), intent: 'complaint' };
export const I_ORDERED: Say = { key: 'i-ordered', item: fix('phrase.fix.i-ordered'), intent: 'what-ordered' };
export const NO_PROBLEM: Say = { key: 'no-problem', item: fix('phrase.fix.no-problem-thanks'), intent: 'accept' };
export const DELICIOUS: Say = { key: 'delicious', item: known('phrase.rest.delicious'), intent: 'praise' };
export const DELICIOUS_BILL: Say = {
  key: 'delicious-bill', item: known('phrase.rest.the-bill'), intent: 'finish',
  say: ['Yes, that was delicious! The bill, please.', 'Oui, c’était délicieux ! L’addition, s’il vous plaît.', '¡Sí, estaba delicioso! La cuenta, por favor.', 'כן, היה טעים מאוד! החשבון, בבקשה.'],
};
export const CARD: Say = { key: 'card', item: known('phrase.money.by-card'), intent: 'payment' };
export const HOW_MUCH: Say = { key: 'how-much', item: known('phrase.money.how-much'), intent: 'price' };
export const YES_PLEASE: Say = { key: 'yes-please', item: known('phrase.coffee.yes-please'), intent: 'yes' };
/** Mission 01 — "Where to?" heard as "where from?": the classic slip, and no fact of the evening. */
export const FROM_ISRAEL: Say = { key: 'from-israel', item: known('phrase.social.from-israel'), intent: 'origin' };

/** One decision: the other person's line, the chunk that decides it (and any context around it), the answer and the
 *  lines that do not fit — one or two, from a different intent; never a line that would also work, and never a line
 *  that tells what is still to come (no table size, dish, drink or payment before its moment): a wrong line is one the
 *  evening already used, or a verified-prior line that carries no fact of the evening. */
interface TurnSpec { id: string; scene: string; line: NpcLine; core: L3; wrapper?: L3; answer: Say; wrong: Say[] }

/** The brief's locked lines, exactly. */
export const LINE = {
  whereTo: npc('Good evening! Where to?', 'Bonsoir ! Où allez-vous ?', '¡Buenas noches! ¿A dónde va?', 'ערב טוב! לאן?'),
  firstTime: npc('No problem. First time in the city?', 'Pas de problème. C’est votre première fois dans la ville ?', 'Sin problema. ¿Es su primera vez en la ciudad?', 'אין בעיה. פעם ראשונה בעיר?'),
  hereOkay: npc('…We are almost there. Is here okay?', '…On est presque arrivés. Ici, ça va ?', '…Ya casi llegamos. ¿Aquí está bien?', '…כמעט הגענו. כאן זה בסדר?'),
  lovelyEvening: npc('Thank you very much! Have a lovely evening!', 'Merci beaucoup ! Passez une bonne soirée !', '¡Muchas gracias! ¡Buenas noches!', 'תודה רבה! ערב נעים!'),
  table: npc('Welcome! A table for how many people?', 'Bienvenue ! Une table pour combien de personnes ?', '¡Bienvenido! ¿Una mesa para cuántas personas?', 'ברוך הבא! שולחן לכמה אנשים?'),
  order: npc('Perfect, follow me. Are you ready to order?', 'Parfait, suivez-moi. Vous êtes prêts à commander ?', 'Perfecto, sígame. ¿Están listos para pedir?', 'מצוין, בואו אחריי. מוכנים להזמין?'),
  drink: npc('Of course. Anything to drink?', 'Bien sûr. Quelque chose à boire ?', 'Claro. ¿Algo de beber?', 'כמובן. משהו לשתות?'),
  anythingElse: npc('Anything else?', 'Autre chose ?', '¿Algo más?', 'עוד משהו?'),
  comingUp: npc('Coming right up!', 'Ça arrive tout de suite !', '¡Enseguida se lo traigo!', 'תכף מגיע!'),
  steak: npc("Here's your meal — one steak!", 'Voici votre plat — un steak !', 'Aquí tiene su plato — ¡un filete!', 'הנה הארוחה שלך — סטייק אחד!'),
  whatOrdered: npc("Oh no, I'm so sorry! What did you order?", 'Oh non, je suis vraiment désolé ! Qu’avez-vous commandé ?', '¡Ay, lo siento muchísimo! ¿Qué pidió?', 'אוי לא, אני מצטער מאוד! מה הזמנת?'),
  rightOne: npc("Of course — I'll bring the right one right away.", 'Bien sûr — je vous apporte le bon tout de suite.', 'Claro — le traigo el correcto enseguida.', 'כמובן — אביא את הנכון מיד.'),
  patience: npc("Thank you for your patience. Here's your pasta.", 'Merci de votre patience. Voici vos pâtes.', 'Gracias por su paciencia. Aquí tiene su pasta.', 'תודה על הסבלנות. הנה הפסטה שלך.'),
  // The jump in time is a scene transition: shown in the app language, never spoken.
  okay: { ...npc('Is everything okay?', 'Tout va bien ?', '¿Va todo bien?', 'הכל בסדר?'), cue: ['מאוחר יותר…', 'Later…'] as Copy },
  cashCard: npc("Here's your bill. That's twenty euros. Cash or card?", 'Voici l’addition. Ça fait vingt euros. Espèces ou carte ?', 'Aquí tiene la cuenta. Son veinte euros. ¿Efectivo o tarjeta?', 'הנה החשבון. זה עשרים יורו. מזומן או כרטיס?'),
  receipt: npc('Insert your card here… all done. Would you like the receipt?', 'Insérez votre carte ici… c’est bon. Vous voulez le ticket ?', 'Inserte su tarjeta aquí… listo. ¿Quiere el recibo?', 'הכנס את הכרטיס כאן… הכל מוכן. רוצה קבלה?'),
  hereYouGo: npc('Here you go. Have a lovely evening!', 'Voilà. Passez une bonne soirée !', 'Aquí tiene. ¡Buenas noches!', 'בבקשה. ערב נעים!'),
} as const;

export const TURNS: readonly TurnSpec[] = [
  // 🚕 RIDE
  { id: 'where-to', scene: 'ride', line: LINE.whereTo, core: ['Where to', 'Où allez-vous', 'A dónde va'], answer: TO_ADDRESS, wrong: [FROM_ISRAEL, YES_PLEASE] },
  { id: 'first-time', scene: 'ride', line: LINE.firstTime, core: ['First time', 'votre première fois', 'su primera vez'], wrapper: ['in the city', 'dans la ville', 'en la ciudad'], answer: FIRST_TIME, wrong: [TO_ADDRESS] },
  { id: 'here-okay', scene: 'ride', line: LINE.hereOkay, core: ['Is here okay', 'Ici, ça va', 'Aquí está bien'], wrapper: ['We are almost there', 'On est presque arrivés', 'Ya casi llegamos'], answer: STOP_KEEP, wrong: [FROM_ISRAEL] },
  // 🍴 DINNER
  { id: 'table', scene: 'dinner', line: LINE.table, core: ['a table for', 'une table pour', 'una mesa para'], wrapper: ['how many people', 'combien de personnes', 'cuántas personas'], answer: TABLE, wrong: [TO_ADDRESS, STOP_KEEP] },
  { id: 'order', scene: 'dinner', line: LINE.order, core: ['ready to order', 'prêts à commander', 'listos para pedir'], wrapper: ['Perfect, follow me', 'Parfait, suivez-moi', 'Perfecto, sígame'], answer: PASTA, wrong: [TABLE, TO_ADDRESS] },
  { id: 'drink', scene: 'dinner', line: LINE.drink, core: ['Anything to drink', 'Quelque chose à boire', 'Algo de beber'], answer: WATER, wrong: [PASTA, TABLE] },
  { id: 'anything-else', scene: 'dinner', line: LINE.anythingElse, core: ['Anything else', 'Autre chose', 'Algo más'], answer: THATS_ALL, wrong: [TABLE, TO_ADDRESS] },
  // ⚠️ THE MEAL (the one surprise)
  { id: 'steak', scene: 'meal', line: LINE.steak, core: ['one steak', 'un steak', 'un filete'], answer: NOT_ORDERED, wrong: [DELICIOUS] },
  { id: 'what-ordered', scene: 'meal', line: LINE.whatOrdered, core: ['What did you order', 'Qu’avez-vous commandé', 'Qué pidió'], wrapper: ["I'm so sorry", 'je suis vraiment désolé', 'lo siento muchísimo'], answer: I_ORDERED, wrong: [NOT_ORDERED] },
  { id: 'right-one', scene: 'meal', line: LINE.rightOne, core: ["I'll bring the right one", 'je vous apporte le bon', 'le traigo el correcto'], answer: NO_PROBLEM, wrong: [NOT_ORDERED] },
  // 👛 PAY — the final
  { id: 'okay', scene: 'pay', line: LINE.okay, core: ['Is everything okay', 'Tout va bien', 'Va todo bien'], answer: DELICIOUS_BILL, wrong: [PASTA, TABLE] },
  // "That's twenty euros" was just said: asking the price shows it was not caught.
  { id: 'cash-card', scene: 'pay', line: LINE.cashCard, core: ['Cash or card', 'Espèces ou carte', 'Efectivo o tarjeta'], answer: CARD, wrong: [HOW_MUCH, THATS_ALL] },
  { id: 'receipt', scene: 'pay', line: LINE.receipt, core: ['Would you like the receipt', 'Vous voulez le ticket', 'Quiere el recibo'], wrapper: ['Insert your card here… all done', 'Insérez votre carte ici… c’est bon', 'Inserte su tarjeta aquí… listo'], answer: YES_PLEASE, wrong: [CARD] },
];

/** The four moments: what frames them (context, never answer data) and the line each one ends on. */
const SCENE_IMAGES: Record<string, string> = {
  ride: 'images/mission29/taxi-evening.jpg',
  dinner: 'images/mission15/waiter.jpg',
  meal: 'images/mission22/wrong-meal.jpg',
  pay: 'images/mission15/waiter.jpg',
};

export const SCENES: readonly { id: string; dialogue: string; icon: string; label: Copy; veil?: { icon: string; label: Copy }; understood: Copy; art: string; cast: string; closing: NpcLine; receipt: Copy }[] = [
  { id: 'ride', dialogue: 'dr-taxi', icon: '🚕', label: ['נסיעה', 'Ride'], understood: ['הנסיעה', 'The ride'], art: '🚕', cast: 'taxi', closing: LINE.lovelyEvening, receipt: ['🚕 הנסיעה.', '🚕 The ride.'] },
  { id: 'dinner', dialogue: 'dr-order', icon: '🍴', label: ['ארוחת ערב', 'Dinner'], understood: ['ארוחת הערב', 'Dinner'], art: '🍴', cast: 'restaurant-meal', closing: LINE.comingUp, receipt: ['🍴 ההזמנה.', '🍴 The order.'] },
  // Not announced: a neutral meal until the steak is served.
  { id: 'meal', dialogue: 'dr-problem', icon: '⚠️', label: ['בעיה', 'Problem'], veil: { icon: '🍽️', label: ['ארוחה', 'Meal'] }, understood: ['בעיה אחת — טופלה', 'A problem — sorted'], art: '🍴', cast: 'restaurant-meal', closing: LINE.patience, receipt: ['⚠️ המנה הלא נכונה — טופלה.', '⚠️ The wrong dish — sorted.'] },
  { id: 'pay', dialogue: 'dr-pay', icon: '👛', label: ['תשלום', 'Pay'], understood: ['התשלום', 'Payment'], art: '🍴', cast: 'restaurant-meal', closing: LINE.hereYouGo, receipt: ['👛 התשלום.', '👛 The payment.'] },
];

/* ── the canonical record (transcript after the pass, the video) ──────────────────────────────────── */

const sayOf = (s: Say) => you(s.item, s.say ? { say: s.say } : {});
export const DR_SCENES: SceneSpec[] = SCENES.map((s) => ({
  id: s.dialogue,
  cold: true,
  receipt: s.receipt,
  lines: [...TURNS.filter((t) => t.scene === s.id).flatMap((t) => [t.line, sayOf(t.answer)]), s.closing],
}));

/* ── the plan the one step plays ───────────────────────────────────────────────────────────────────── */

const IX: Record<MissionLang, 0 | 1 | 2> = { en: 0, fr: 1, es: 2 };
const T = (c: Copy) => ({ he: c[0], en: c[1] });

export function dressRehearsalPlan(lang: MissionLang): NoSubtitlesPlan {
  const i = IX[lang];
  const option = (s: Say): NsOption => ({ id: s.key, itemId: `${lang}.${s.item.id}`, text: (s.say ?? s.item.t)[i], intent: s.intent });
  const turn = (t: TurnSpec): NsTurn => ({
    id: t.id, scene: t.scene, line: spokenLine(t.line.t, lang), core: t.core[i], ...(t.wrapper ? { wrapper: t.wrapper[i] } : {}),
    asks: t.answer.intent, options: [option(t.answer), ...t.wrong.map(option)], correct: t.answer.key,
    ...(t.line.cue ? { cue: T(t.line.cue) } : {}),
  });
  const scenes: NsScene[] = SCENES.map((s) => ({
    id: s.id, icon: s.icon, label: T(s.label), understood: T(s.understood), ...(s.veil ? { veil: { icon: s.veil.icon, label: T(s.veil.label) } } : {}),
    art: { emoji: s.art, image: SCENE_IMAGES[s.id] }, cast: s.cast, closing: spokenLine(s.closing.t, lang),
  }));
  return {
    id: 'full-evening',
    subtitles: true,
    scenes,
    turns: TURNS.map(turn),
    mix: [],
    copy: {
      slow: T(['🐢 שוב, לאט', '🐢 Again, slowly']),
      rescue: T(['💡 מה זה אומר', '💡 What it means']),
      resultTitle: T(['✅ הערב הושלם', '✅ EVENING COMPLETE']),
      resultBody: T(['עברת ערב שלם — בעצמך:', 'You handled the whole evening yourself:']),
    },
  };
}

/** Lines offered only as lines that do not fit (so the mission's sentences include them). */
const WRONG_ONLY: SpecItem[] = [DELICIOUS, HOW_MUCH, FROM_ISRAEL].map((s) => s.item);

/** After the opening card: the evening, the video when one is approved, the victory screen. Nothing else. */
const steps = (lang: MissionLang): BootcampStep[] => [{ kind: 'rehearsal', plan: dressRehearsalPlan(lang) }, { kind: 'video', mode: 'again' }, { kind: 'summary' }];

export const DRESS_REHEARSAL: MissionSpec = {
  day: 28,
  title: ['חזרה גנרלית: ערב שלם', 'Dress Rehearsal: Full Evening'],
  icon: '🌙',
  numbered: true,
  intro: [['עוברים את הערב — לבד.', 'Handle the evening on your own.']],
  cta: ['מתחילים', 'Start'],
  scenes: DR_SCENES,
  hear: [],
  extra: WRONG_ONLY,
  steps,
};
