import { fromItems, itemOf, npc, spokenLine, you, type Copy, type L3, type L4, type MissionLang, type MissionSpec, type NpcLine, type SceneSpec, type SpecItem } from '../author.js';
import type { BootcampItem, BootcampStep } from '../types.js';
import type { NoSubtitlesPlan, NsIntent, NsOption, NsScene, NsSceneId, NsTurn } from '../noSubtitles.js';
import { DAY1_ITEMS } from '../day1.js';
import { DAY2_ITEMS } from '../day2.js';
import { DAY4_ITEMS } from '../day4.js';
import { DAY12_ITEMS } from '../day12.js';
import { DAY18_ITEMS } from '../day18.js';
import { DAY1_FR_ITEMS } from '../fr/day1.js';
import { DAY2_FR_ITEMS } from '../fr/day2.js';
import { DAY4_FR_ITEMS } from '../fr/day4.js';
import { DAY12_FR_ITEMS } from '../fr/day12.js';
import { DAY18_FR_ITEMS } from '../fr/day18.js';
import { DAY1_ES_ITEMS } from '../es/day1.js';
import { DAY2_ES_ITEMS } from '../es/day2.js';
import { DAY4_ES_ITEMS } from '../es/day4.js';
import { DAY12_ES_ITEMS } from '../es/day12.js';
import { DAY18_ES_ITEMS } from '../es/day18.js';
import { SMALL_TALK } from './smallTalk.js';

/**
 * No Subtitles — Mission 28. A PERFORMANCE mission: nothing is taught (no card, no deck, no grammar, no builder, no
 * separate No Help — the whole mission is No Help). Three familiar scenes are HEARD, never read: 🚉 get around → 🍽️ eat
 * out → 🌇 talk to someone, four decisions each; then a 🎧 QUICK MIX of four fresh variations; then a confidence result.
 * The engine is `noSubtitles.ts` (`subtitles: false`, the recovery ladder); this file is the content.
 *
 *   - Every learner answer is a sentence of Missions 01–27 (same id, same wording), so nothing new is produced.
 *   - Every answer-driving line has a `core` that `learnedBefore(lang, 28)` verifies; a new `wrapper` around it (only
 *     "how many people") is context the answer never depends on.
 *   - One canonical line was changed by the strict audit: "You should try the old town." — should / debería / devriez
 *     were never taught — is now "Welcome! The old town is beautiful." (every word verified prior, in every language).
 *   - Every option on a line has a different intent (`NsIntent`): exactly one fits what was asked.
 * The scenes below are the canonical record (transcript, Listen after the pass, the video); the mission itself is played
 * by the one `noSubtitles` step. AI linguistic review completed; native review still recommended.
 */
const EN: BootcampItem[] = [...DAY1_ITEMS, ...DAY2_ITEMS, ...DAY4_ITEMS, ...DAY12_ITEMS, ...DAY18_ITEMS];
const FR: BootcampItem[] = [...DAY1_FR_ITEMS, ...DAY2_FR_ITEMS, ...DAY4_FR_ITEMS, ...DAY12_FR_ITEMS, ...DAY18_FR_ITEMS];
const ES: BootcampItem[] = [...DAY1_ES_ITEMS, ...DAY2_ES_ITEMS, ...DAY4_ES_ITEMS, ...DAY12_ES_ITEMS, ...DAY18_ES_ITEMS];
/** A sentence a hand-written mission taught. */
const known = (id: string): SpecItem => fromItems(id, EN, FR, ES);
/** A sentence Mission 23 (Small Talk) taught. */
const talk = (id: string): SpecItem => itemOf(SMALL_TALK, id);

/** A line the learner may say: a taught sentence, sometimes wrapped ("Yes, …"), and what it does. */
interface Say { key: string; item: SpecItem; say?: L4; intent: NsIntent }

export const TICKET: Say = { key: 'ticket', item: known('phrase.trans.one-ticket'), intent: 'destination' };
export const SINGLE: Say = { key: 'single', item: known('phrase.trans.single'), intent: 'ticket-type' };
export const CARD: Say = { key: 'card', item: known('phrase.money.by-card'), intent: 'payment' };
export const MUSEUM: Say = { key: 'museum', item: known('phrase.trans.does-stop'), intent: 'route' };
export const WHICH_PLATFORM: Say = { key: 'which-platform', item: known('phrase.trans.which-platform'), intent: 'platform' };
export const TABLE: Say = { key: 'table', item: known('phrase.rest.table-two'), intent: 'table' };
export const WATER: Say = { key: 'water', item: known('phrase.rest.water'), intent: 'drink' };
export const PASTA: Say = { key: 'pasta', item: known('phrase.rest.ill-have'), intent: 'order' };
export const DELICIOUS: Say = { key: 'delicious', item: known('phrase.rest.delicious'), intent: 'praise' };
export const BILL: Say = { key: 'bill', item: known('phrase.rest.the-bill'), intent: 'bill' };
export const DELICIOUS_BILL: Say = {
  key: 'delicious-bill', item: known('phrase.rest.the-bill'), intent: 'finish',
  say: ['Yes, that was delicious! The bill, please.', 'Oui, c’était délicieux ! L’addition, s’il vous plaît.', '¡Sí, estaba delicioso! La cuenta, por favor.', 'כן, היה טעים מאוד! החשבון, בבקשה.'],
};
export const BEAUTIFUL: Say = { key: 'beautiful', item: talk('phrase.talk.beautiful-place'), intent: 'compliment' };
export const FIRST_TIME: Say = {
  key: 'first-time', item: known('phrase.social.first-time'), intent: 'first-time',
  say: ["Yes, it's my first time here.", 'Oui, c’est ma première fois ici.', 'Sí, es mi primera vez aquí.', 'כן, זו הפעם הראשונה שלי כאן.'],
};
export const RECOMMEND: Say = { key: 'recommend', item: talk('phrase.talk.recommend-place'), intent: 'recommendation' };
export const NICE_TALKING: Say = {
  key: 'nice-talking', item: talk('phrase.talk.nice-talking'), intent: 'goodbye',
  say: ['Thank you! It was nice talking to you.', 'Merci ! C’était sympa de discuter avec vous.', '¡Gracias! Ha sido un placer hablar con usted.', 'תודה! היה נעים לדבר איתך.'],
};

/** One decision: what the other person says (heard), the chunk that decides it, the answer and two lines that do not fit. */
interface TurnSpec { id: string; scene: NsSceneId; line: NpcLine; core: L3; wrapper?: L3; answer: Say; wrong: [Say, Say] }

/** The canonical lines (the brief's locked dialogue) — and the ONE audited change. */
export const LINE = {
  whereTo: npc('Hello! Where to?', 'Bonjour ! Où allez-vous ?', '¡Hola! ¿A dónde va?', 'שלום! לאן?'),
  singleReturn: npc('Single or return?', 'Aller simple ou aller-retour ?', '¿Solo ida o ida y vuelta?', 'הלוך או הלוך-חזור?'),
  cashCard: npc("That's three euros. Cash or card?", 'Ça fait trois euros. Espèces ou carte ?', 'Son tres euros. ¿Efectivo o tarjeta?', 'זה שלושה יורו. מזומן או כרטיס?'),
  platform: npc('Platform two. It leaves every ten minutes.', 'Quai numéro deux. Ça part toutes les dix minutes.', 'Andén número dos. Sale cada diez minutos.', 'רציף שתיים. יוצא כל עשר דקות.'),
  threeStops: npc("Yes — it's three stops. I'll tell you when.", 'Oui — c’est à trois arrêts. Je vous dirai quand.', 'Sí — son tres paradas. Le aviso cuándo.', 'כן — זה שלוש תחנות. אני אגיד לך מתי.'),
  table: npc('Good evening! A table for how many people?', 'Bonsoir ! Une table pour combien de personnes ?', '¡Buenas noches! ¿Una mesa para cuántas personas?', 'ערב טוב! שולחן לכמה אנשים?'),
  drink: npc('Perfect, follow me. Here are your menus. Anything to drink?', 'Parfait, suivez-moi. Voici vos menus. Quelque chose à boire ?', 'Perfecto, sígame. Aquí tienen las cartas. ¿Algo de beber?', 'מצוין, בואו אחריי. הנה התפריטים. משהו לשתות?'),
  order: npc('Are you ready to order?', 'Vous êtes prêts à commander ?', '¿Están listos para pedir?', 'מוכנים להזמין?'),
  // The jump in time is a scene transition: shown in the app language, never spoken.
  okay: { ...npc('Is everything okay?', 'Tout va bien ?', '¿Va todo bien?', 'הכל בסדר?'), cue: ['מאוחר יותר…', 'Later…'] as Copy },
  enjoyed: npc('So glad you enjoyed it. Here you are — have a lovely evening!', 'Ravi que ça vous ait plu. Voici — passez une bonne soirée !', 'Me alegro de que les gustara. Aquí tienen — ¡que pasen buena noche!', 'שמח שנהניתם. בבקשה — ערב נעים!'),
  view: npc("Hi! Beautiful view, isn't it?", 'Bonjour ! Belle vue, n’est-ce pas ?', '¡Hola! Bonita vista, ¿verdad?', 'היי! נוף יפה, נכון?'),
  firstTime: npc('It really is. Is this your first time here?', 'C’est vrai. C’est votre première fois ici ?', 'Es verdad. ¿Es su primera vez aquí?', 'באמת. זו הפעם הראשונה שלך כאן?'),
  // AUDITED CHANGE. Canonical: "Welcome! You should try the old town." / "¡Bienvenido! Debería visitar el casco antiguo." /
  // "Bienvenue ! Vous devriez essayer la vieille ville." — should / debería / devriez are not verified prior in any
  // language (Mission 25 only labelled "You should go to the police." with a chip). Every word below is.
  oldTown: npc('Welcome! The old town is beautiful.', 'Bienvenue ! La vieille ville est magnifique.', '¡Bienvenido! El casco antiguo es precioso.', 'ברוך הבא! העיר העתיקה יפהפייה.'),
  mamaRosa: npc("Of course — try 'Mama Rosa', in the old town. It's very good.", 'Bien sûr — essayez « Mama Rosa », dans la vieille ville. C’est très bon.', 'Claro — pruebe «Mama Rosa», en el casco antiguo. Es muy bueno.', "בטח — תנסה את 'מאמא רוזה', בעיר העתיקה. מאוד טוב שם."),
  enjoyTrip: npc('You too! Enjoy the rest of your trip!', 'Vous aussi ! Profitez bien du reste de votre voyage !', '¡Igualmente! ¡Que disfrute del resto del viaje!', 'גם אתה! תיהנה מהמשך הטיול!'),
} as const;

/** The canonical line the audit replaced, exactly as the brief has it — kept for the record and the tests. */
export const SHOULD_LINE: L4 = ['Welcome! You should try the old town.', 'Bienvenue ! Vous devriez essayer la vieille ville.', '¡Bienvenido! Debería visitar el casco antiguo.', 'ברוך הבא! כדאי לך לנסות את העיר העתיקה.'];

export const TURNS: readonly TurnSpec[] = [
  // 🚉 GET AROUND
  { id: 'where-to', scene: 'station', line: LINE.whereTo, core: ['Where to', 'Où allez-vous', 'A dónde va'], answer: TICKET, wrong: [TABLE, CARD] },
  { id: 'single-return', scene: 'station', line: LINE.singleReturn, core: ['Single or return', 'Aller simple ou aller-retour', 'Solo ida o ida y vuelta'], answer: SINGLE, wrong: [CARD, MUSEUM] },
  { id: 'cash-card', scene: 'station', line: LINE.cashCard, core: ['Cash or card', 'Espèces ou carte', 'Efectivo o tarjeta'], answer: CARD, wrong: [SINGLE, TICKET] },
  // The platform was just given: asking for it shows the line was not caught.
  { id: 'platform', scene: 'station', line: LINE.platform, core: ['Platform two', 'Quai numéro deux', 'Andén número dos'], answer: MUSEUM, wrong: [WHICH_PLATFORM, CARD] },
  // 🍽️ EAT OUT
  { id: 'table', scene: 'restaurant', line: LINE.table, core: ['a table for', 'une table pour', 'una mesa para'], wrapper: ['how many people', 'combien de personnes', 'cuántas personas'], answer: TABLE, wrong: [PASTA, WATER] },
  { id: 'drink', scene: 'restaurant', line: LINE.drink, core: ['Anything to drink', 'Quelque chose à boire', 'Algo de beber'], wrapper: ['Perfect, follow me. Here are your menus', 'Parfait, suivez-moi. Voici vos menus', 'Perfecto, sígame. Aquí tienen las cartas'], answer: WATER, wrong: [BILL, TABLE] },
  { id: 'order', scene: 'restaurant', line: LINE.order, core: ['ready to order', 'prêts à commander', 'listos para pedir'], answer: PASTA, wrong: [DELICIOUS, TABLE] },
  { id: 'okay', scene: 'restaurant', line: LINE.okay, core: ['Is everything okay', 'Tout va bien', 'Va todo bien'], answer: DELICIOUS_BILL, wrong: [PASTA, TABLE] },
  // 🌇 TALK TO SOMEONE
  { id: 'view', scene: 'conversation', line: LINE.view, core: ['Beautiful view', 'Belle vue', 'Bonita vista'], answer: BEAUTIFUL, wrong: [RECOMMEND, NICE_TALKING] },
  { id: 'first-time', scene: 'conversation', line: LINE.firstTime, core: ['your first time here', 'votre première fois ici', 'su primera vez aquí'], answer: FIRST_TIME, wrong: [BEAUTIFUL, NICE_TALKING] },
  { id: 'old-town', scene: 'conversation', line: LINE.oldTown, core: ['the old town', 'la vieille ville', 'el casco antiguo'], answer: RECOMMEND, wrong: [FIRST_TIME, MUSEUM] },
  // The recommendation was just given: asking for one again shows it was not caught.
  { id: 'mama-rosa', scene: 'conversation', line: LINE.mamaRosa, core: ["try 'Mama Rosa'", 'essayez', 'pruebe'], answer: NICE_TALKING, wrong: [RECOMMEND, PASTA] },
];

/** 🎧 QUICK MIX — the same worlds, natural rewordings made only of verified-prior words; the same answers. */
export const MIX: readonly TurnSpec[] = [
  { id: 'mix-card', scene: 'station', line: npc("That's ten euros. Card or cash?", 'Ça fait dix euros. Carte ou espèces ?', 'Son diez euros. ¿Tarjeta o efectivo?', 'זה עשרה יורו. כרטיס או מזומן?'), core: ['Card or cash', 'Carte ou espèces', 'Tarjeta o efectivo'], answer: CARD, wrong: [SINGLE, BILL] },
  { id: 'mix-drink', scene: 'restaurant', line: npc('And to drink?', 'Et à boire ?', '¿Y para beber?', 'ולשתות?'), core: ['to drink', 'à boire', 'beber'], answer: WATER, wrong: [PASTA, TABLE] },
  { id: 'mix-first', scene: 'conversation', line: npc('Hi! First time here?', 'Bonjour ! Première fois ici ?', '¡Hola! ¿Primera vez aquí?', 'היי! פעם ראשונה כאן?'), core: ['First time here', 'Première fois ici', 'Primera vez aquí'], answer: FIRST_TIME, wrong: [RECOMMEND, NICE_TALKING] },
  { id: 'mix-pasta', scene: 'restaurant', line: npc('Is everything okay with the pasta?', 'Tout va bien avec les pâtes ?', '¿Todo bien con la pasta?', 'הכל בסדר עם הפסטה?'), core: ['Is everything okay', 'Tout va bien', 'Todo bien'], answer: DELICIOUS_BILL, wrong: [PASTA, TABLE] },
];

/** The three scenes: what frames them (context only, never answer data) and the line each one ends on. */
const SCENE_IMAGES: Partial<Record<NsSceneId, string>> = {
  station: 'images/mission19/platform.jpg',
  restaurant: 'images/mission15/waiter.jpg',
  conversation: 'images/mission20/chat.jpg',
};

export const SCENES: readonly { id: NsSceneId; icon: string; label: Copy; understood: Copy; art: string; cast?: string; closing: NpcLine; receipt: Copy }[] = [
  { id: 'station', icon: '🚉', label: ['תחנה', 'Station'], understood: ['הבנת את התחנה', 'Transport understood'], art: '🚉', cast: 'public-transport', closing: LINE.threeStops, receipt: ['🚉 תחנה, רק באוזניים.', '🚉 A station, by ear alone.'] },
  { id: 'restaurant', icon: '🍽️', label: ['מסעדה', 'Restaurant'], understood: ['הבנת את המסעדה', 'Restaurant understood'], art: '🍽️', cast: 'restaurant-meal', closing: LINE.enjoyed, receipt: ['🍽️ מסעדה, רק באוזניים.', '🍽️ A restaurant, by ear alone.'] },
  { id: 'conversation', icon: '🌇', label: ['שיחה', 'Conversation'], understood: ['הבנת את השיחה', 'Conversation understood'], art: '🌇', closing: LINE.enjoyTrip, receipt: ['🌇 שיחה עם מקומי, רק באוזניים.', '🌇 A chat with a local, by ear alone.'] },
];

/* ── the canonical record: one scene per world (transcript, Listen after the pass, the video) ───────── */

const sayOf = (s: Say) => you(s.item, s.say ? { say: s.say } : {});
export const NS_SCENES: SceneSpec[] = SCENES.map((s) => ({
  id: `ns-${s.id}`,
  cold: true,
  receipt: s.receipt,
  lines: [...TURNS.filter((t) => t.scene === s.id).flatMap((t) => [t.line, sayOf(t.answer)]), s.closing],
}));

/* ── the plan the one step plays ────────────────────────────────────────────────────────────────── */

const IX: Record<MissionLang, 0 | 1 | 2> = { en: 0, fr: 1, es: 2 };
const T = (c: Copy) => ({ he: c[0], en: c[1] });

export function noSubtitlesPlan(lang: MissionLang): NoSubtitlesPlan {
  const i = IX[lang];
  const option = (s: Say): NsOption => ({ id: s.key, itemId: `${lang}.${s.item.id}`, text: (s.say ?? s.item.t)[i], intent: s.intent });
  const turn = (t: TurnSpec): NsTurn => ({
    id: t.id, scene: t.scene, line: spokenLine(t.line.t, lang), core: t.core[i], ...(t.wrapper ? { wrapper: t.wrapper[i] } : {}),
    asks: t.answer.intent, options: [option(t.answer), ...t.wrong.map(option)], correct: t.answer.key,
    ...(t.line.cue ? { cue: T(t.line.cue) } : {}),
  });
  const scenes: NsScene[] = SCENES.map((s) => ({
    id: s.id, icon: s.icon, label: T(s.label), understood: T(s.understood), art: { emoji: s.art, image: SCENE_IMAGES[s.id] }, ...(s.cast ? { cast: s.cast } : {}), closing: spokenLine(s.closing.t, lang),
  }));
  return {
    id: 'no-subtitles',
    subtitles: false,
    scenes,
    turns: TURNS.map(turn),
    mix: MIX.map(turn),
    mixArt: { emoji: '🎧' },
    copy: {
      mix: T(['🎧 מיקס מהיר', '🎧 QUICK MIX']),
      mixStage: T(['מיקס', 'Mix']),
      slow: T(['🐢 שוב, לאט', '🐢 Again, slowly']),
      rescue: T(['📝 מה נאמר', '📝 What was said']),
      resultTitle: T(['✅ הבנת שיחות אמיתיות', '✅ YOU UNDERSTOOD REAL CONVERSATIONS']),
      resultBody: T(['בלי כתוביות ובלי תרגום — שמעת, הבנת וענית.', 'No subtitles, no translation — you heard, understood and answered.']),
    },
  };
}

/** Every line offered only as a line that does not fit (so the mission's sentences include it). */
const WRONG_ONLY: SpecItem[] = [WHICH_PLATFORM, DELICIOUS].map((s) => s.item);

/** The journey after the opening card: the one performance step, the video when one is approved, the victory screen. */
const noSubtitlesSteps = (lang: MissionLang): BootcampStep[] => [{ kind: 'noSubtitles', plan: noSubtitlesPlan(lang) }, { kind: 'video', mode: 'again' }, { kind: 'summary' }];

export const NO_SUBTITLES: MissionSpec = {
  day: 27,
  title: ['בלי כתוביות', 'No Subtitles'],
  icon: '🎧',
  numbered: true,
  intro: [['מקשיבים. מבינים. עונים.', 'Listen. Understand. Respond.']],
  cta: ['להוריד את הכתוביות', 'Take the subtitles off'],
  scenes: NS_SCENES,
  hear: [],
  extra: WRONG_ONLY,
  steps: noSubtitlesSteps,
};
