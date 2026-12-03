import { fromItems, itemOf, npc, spokenLine, tool, you, type Copy, type L3, type L4, type MissionLang, type MissionSpec, type NpcLine, type SceneSpec, type SpecItem } from '../author.js';
import type { BootcampItem, BootcampStep, Finale } from '../types.js';
import type { NoSubtitlesPlan, NsIntent, NsOption, NsScene, NsTurn } from '../noSubtitles.js';
import { DAY1_ITEMS } from '../day1.js';
import { DAY2_ITEMS } from '../day2.js';
import { DAY3_ITEMS } from '../day3.js';
import { DAY4_ITEMS } from '../day4.js';
import { DAY6_ITEMS } from '../day6.js';
import { DAY7_ITEMS } from '../day7.js';
import { DAY8_ITEMS } from '../day8.js';
import { DAY10_ITEMS } from '../day10.js';
import { DAY12_ITEMS } from '../day12.js';
import { DAY16_ITEMS } from '../day16.js';
import { DAY18_ITEMS } from '../day18.js';
import { DAY1_FR_ITEMS } from '../fr/day1.js';
import { DAY2_FR_ITEMS } from '../fr/day2.js';
import { DAY3_FR_ITEMS } from '../fr/day3.js';
import { DAY4_FR_ITEMS } from '../fr/day4.js';
import { DAY6_FR_ITEMS } from '../fr/day6.js';
import { DAY7_FR_ITEMS } from '../fr/day7.js';
import { DAY8_FR_ITEMS } from '../fr/day8.js';
import { DAY10_FR_ITEMS } from '../fr/day10.js';
import { DAY12_FR_ITEMS } from '../fr/day12.js';
import { DAY16_FR_ITEMS } from '../fr/day16.js';
import { DAY18_FR_ITEMS } from '../fr/day18.js';
import { DAY1_ES_ITEMS } from '../es/day1.js';
import { DAY2_ES_ITEMS } from '../es/day2.js';
import { DAY3_ES_ITEMS } from '../es/day3.js';
import { DAY4_ES_ITEMS } from '../es/day4.js';
import { DAY6_ES_ITEMS } from '../es/day6.js';
import { DAY7_ES_ITEMS } from '../es/day7.js';
import { DAY8_ES_ITEMS } from '../es/day8.js';
import { DAY10_ES_ITEMS } from '../es/day10.js';
import { DAY12_ES_ITEMS } from '../es/day12.js';
import { DAY16_ES_ITEMS } from '../es/day16.js';
import { DAY18_ES_ITEMS } from '../es/day18.js';
import { EVERYDAY_CORE } from './everydayCore.js';
import { FIXING_PROBLEMS } from './fixingProblems.js';
import { FUTURE_PLANS } from './futurePlans.js';
import { OPINIONS } from './opinions.js';
import { PAST_EVENTS } from './pastEvents.js';

/**
 * A Complete Day Abroad Alone — Mission 30, the CAPSTONE of the Core 30: ONE day, morning to night, and then
 * ✅ YOU'RE READY. Not a lesson: 🌅 START THE DAY (2) → 🚕 GET AROUND (3) → 🍽️ EAT & FIX IT (5) → 🌆 A REAL CONVERSATION
 * (7) → 🌙 END THE DAY (2). Nineteen decisions, nothing taught (no card, deck, grammar, builder, No Help, Quick Mix or
 * second final): the day IS the course's final test. Played by one `rehearsal` step on the performance engine
 * (`noSubtitles.ts`, `subtitles: true` — the Mission 29 presentation): the other person's line is WRITTEN in the language
 * being learned and never translated before the answer; a miss is said again slowly, a second miss shows that one
 * line's meaning.
 *   - Every learner line is a sentence of Missions 01–29 (same id, same wording) — or two of them said together — so
 *     nothing new is produced. Every answer-driving line has a `core` that `learnedBefore(lang, 30)` verifies; every
 *     word of every line — "traffic" included — was met with its meaning before. The canonical dialogue needed NO
 *     change: the duration answer is Mission 21's own line in every language ("I'll be there for two weeks." /
 *     "Voy a estar allí dos semanas." / "Je vais rester deux semaines."); the order is Mission 14's own "without onions"
 *     sentence; EN "No onions, please." is transfer (Mission 03's "Milk, no sugar." + Mission 14's "onions").
 *   - Three learner lines are acknowledgements, not decisions ("Okay, thank you.", "No problem, thank you.",
 *     "Thank you. Good night!"): each plays by itself after the other person's line (`aside`) — no choice, no tap.
 *   - The one problem (the chicken arrives WITH onions) is never announced: no stage, label, picture or option shows it
 *     before the dish is served. The timeline is 🌅 → 🚕 → 🍽️ → 🌆 → 🌙 and nothing else.
 *   - The day hands off (`handoff`) to the mission's finale — ✅ YOU'RE READY — the summary step, which records the
 *     completion with the existing progress model.
 * The scenes below are the canonical record (the transcript after the pass, the video). AI linguistic review completed;
 * native review still recommended.
 */
const EN: BootcampItem[] = [...DAY1_ITEMS, ...DAY2_ITEMS, ...DAY3_ITEMS, ...DAY4_ITEMS, ...DAY6_ITEMS, ...DAY7_ITEMS, ...DAY8_ITEMS, ...DAY10_ITEMS, ...DAY12_ITEMS, ...DAY16_ITEMS, ...DAY18_ITEMS];
const FR: BootcampItem[] = [...DAY1_FR_ITEMS, ...DAY2_FR_ITEMS, ...DAY3_FR_ITEMS, ...DAY4_FR_ITEMS, ...DAY6_FR_ITEMS, ...DAY7_FR_ITEMS, ...DAY8_FR_ITEMS, ...DAY10_FR_ITEMS, ...DAY12_FR_ITEMS, ...DAY16_FR_ITEMS, ...DAY18_FR_ITEMS];
const ES: BootcampItem[] = [...DAY1_ES_ITEMS, ...DAY2_ES_ITEMS, ...DAY3_ES_ITEMS, ...DAY4_ES_ITEMS, ...DAY6_ES_ITEMS, ...DAY7_ES_ITEMS, ...DAY8_ES_ITEMS, ...DAY10_ES_ITEMS, ...DAY12_ES_ITEMS, ...DAY16_ES_ITEMS, ...DAY18_ES_ITEMS];
const known = (id: string): SpecItem => fromItems(id, EN, FR, ES);

/** A line the learner may say: a taught sentence (sometimes two said together), and what it does. */
interface Say { key: string; item: SpecItem; say?: L4; intent: NsIntent }

// 🌅 the morning
export const KEY: Say = { key: 'key', item: itemOf(EVERYDAY_CORE, 'phrase.core.i-have'), intent: 'key' };
export const MAP: Say = { key: 'map', item: itemOf(EVERYDAY_CORE, 'phrase.core.do-you-have'), intent: 'request' };
// 🚕 the taxi
export const TO_ADDRESS: Say = { key: 'address', item: known('phrase.taxi.to-address'), intent: 'address' };
export const TWO_WEEKS: Say = { key: 'two-weeks', item: known('phrase.border.two-weeks'), intent: 'duration' };
export const STOP_KEEP: Say = {
  key: 'stop-keep', item: known('phrase.taxi.stop-here'), intent: 'stop',
  say: ['Stop here, please. Keep the change.', 'Arrêtez-vous ici, s’il vous plaît. Gardez la monnaie.', 'Pare aquí, por favor. Quédese con el cambio.', 'עצור כאן, בבקשה. תשאיר את העודף.'],
};
// 🍽️ the meal
export const TABLE: Say = {
  key: 'table', item: known('phrase.rest.table-two'), intent: 'table',
  say: ['No — a table for two, please.', 'Non — une table pour deux, s’il vous plaît.', 'No — una mesa para dos, por favor.', 'לא — שולחן לשניים, בבקשה.'],
};
/** The exact line, learned whole (Mission 14's own "without onions" sentence) — no wrapper needed. */
export const CHICKEN: Say = { key: 'chicken', item: known('phrase.rest.chicken-no-onions'), intent: 'order' };
export const NOT_ORDERED: Say = { key: 'not-ordered', item: itemOf(FIXING_PROBLEMS, 'phrase.fix.not-ordered'), intent: 'complaint' };
export const NO_ONIONS: Say = {
  key: 'no-onions', item: known('phrase.rest.no-onions'), intent: 'what-ordered',
  say: ['The chicken. No onions, please.', 'Le poulet. Sans oignons, s’il vous plaît.', 'El pollo. Sin cebolla, por favor.', 'את העוף. בלי בצל, בבקשה.'],
};
export const DELICIOUS_BILL: Say = {
  key: 'delicious-bill', item: known('phrase.rest.the-bill'), intent: 'finish',
  say: ['Yes, that was delicious! The bill, please.', 'Oui, c’était délicieux ! L’addition, s’il vous plaît.', '¡Sí, estaba delicioso! La cuenta, por favor.', 'כן, היה טעים מאוד! החשבון, בבקשה.'],
};
// 🌆 the conversation
export const FROM_ISRAEL: Say = { key: 'from-israel', item: known('phrase.social.from-israel'), intent: 'origin' };
export const WENT: Say = { key: 'old-town', item: itemOf(PAST_EVENTS, 'phrase.past.i-went'), intent: 'past' };
export const GREAT: Say = { key: 'it-was-great', item: itemOf(PAST_EVENTS, 'phrase.past.it-was-great'), intent: 'liked' };
export const VIETNAM: Say = { key: 'vietnam', item: itemOf(FUTURE_PLANS, 'phrase.future.going-to-vietnam'), intent: 'next-place' };
/** Mission 21's own line in every language — the capstone reuses it word for word. */
export const THERE_TWO_WEEKS: Say = { key: 'there-two-weeks', item: itemOf(FUTURE_PLANS, 'phrase.future.ill-be-there'), intent: 'stay' };
export const DONT_THINK: Say = { key: 'dont-think-so', item: itemOf(OPINIONS, 'phrase.opin.dont-think-so'), intent: 'opinion' };
export const ASK_BACK: Say = {
  key: 'ask-back', item: itemOf(FUTURE_PLANS, 'phrase.future.where-next'), intent: 'ask-back',
  say: ['And you? Where are you going next?', 'Et toi ? Tu vas où après ?', '¿Y tú? ¿A dónde vas después?', 'ואתה? לאן אתה נוסע אחרי זה?'],
};
// 🌙 the night
export const YES_THANKS: Say = {
  key: 'yes-thanks', item: tool('thank-you'), intent: 'confirm',
  say: ['Yes, thank you.', 'Oui, merci.', 'Sí, gracias.', 'כן, תודה.'],
};
export const GOOD: Say = { key: 'it-was-good', item: itemOf(PAST_EVENTS, 'phrase.past.it-was-good'), intent: 'how-was' };

// Offered only as lines that do not fit — verified prior, and carrying no fact still to come in the day.
export const RESERVATION: Say = { key: 'reservation', item: known('phrase.hotel.reservation'), intent: 'booking' };
export const I_KNOW: Say = { key: 'i-know', item: itemOf(EVERYDAY_CORE, 'phrase.core.i-know'), intent: 'know' };
export const ONE_TICKET: Say = { key: 'one-ticket', item: known('phrase.trans.one-ticket'), intent: 'ticket-type' };
export const AT_HOTEL: Say = { key: 'at-hotel', item: known('phrase.border.staying-hotel'), intent: 'lodging' };
export const DELICIOUS: Say = { key: 'delicious', item: known('phrase.rest.delicious'), intent: 'praise' };
export const HOSTEL: Say = { key: 'hostel', item: itemOf(PAST_EVENTS, 'phrase.past.i-stayed'), intent: 'lodging' };
export const AFTER_THAT: Say = { key: 'after-that', item: itemOf(FUTURE_PLANS, 'phrase.future.after-that'), intent: 'after' };
export const TOMORROW: Say = { key: 'tomorrow', item: itemOf(FUTURE_PLANS, 'phrase.future.tomorrow-morning'), intent: 'plan' };

/** The acknowledgements — part of the story, never a decision: each plays by itself after the other person's line. */
export const OKAY_THANKS: L4 = ['Okay, thank you.', 'D’accord, merci.', 'De acuerdo, gracias.', 'בסדר, תודה.'];
export const NO_PROBLEM_THANKS: SpecItem = itemOf(FIXING_PROBLEMS, 'phrase.fix.no-problem-thanks');
export const THANKS_GOOD_NIGHT: L4 = ['Thank you. Good night!', 'Merci. Bonne nuit !', 'Gracias. ¡Buenas noches!', 'תודה. לילה טוב!'];

/** The canonical lines, exactly. */
export const LINE = {
  key: npc('Good morning! Do you have your key?', 'Bonjour ! Vous avez votre clé ?', '¡Buenos días! ¿Tiene su llave?', 'בוקר טוב! יש לך את המפתח?'),
  need: npc('Good. Do you need anything?', 'Très bien. Vous avez besoin de quelque chose ?', 'Muy bien. ¿Necesita algo?', 'יופי. אתה צריך משהו?'),
  greatDay: npc('Here you go. Have a great day!', 'Tenez. Bonne journée !', 'Aquí tiene. ¡Que tenga un buen día!', 'בבקשה. שיהיה יום מעולה!'),
  whereTo: npc('Hello! Where to?', 'Bonjour ! Où allez-vous ?', '¡Hola! ¿A dónde va?', 'שלום! לאן?'),
  howLong: npc('How long are you here for?', 'Vous êtes ici pour combien de temps ?', '¿Cuánto tiempo está aquí?', 'לכמה זמן אתה כאן?'),
  fare: npc("It's about fifteen euros. There's a lot of traffic right now.", 'C’est environ quinze euros. Il y a beaucoup de circulation en ce moment.', 'Son unos quince euros. Hay mucho tráfico ahora mismo.', 'זה בערך חמישה עשר יורו. יש הרבה פקקים עכשיו.'),
  hereOkay: npc('…We are almost there. Is here okay?', '…On est presque arrivés. Ici, ça va ?', '…Ya casi llegamos. ¿Aquí está bien?', '…כמעט הגענו. כאן זה בסדר?'),
  enjoy: npc('Thank you very much! Enjoy your day!', 'Merci beaucoup ! Bonne journée !', '¡Muchas gracias! ¡Que tenga un buen día!', 'תודה רבה! שיהיה יום נעים!'),
  reservation: npc('Hello! Do you have a reservation?', 'Bonjour ! Vous avez une réservation ?', '¡Hola! ¿Tiene reserva?', 'שלום! יש לכם הזמנה?'),
  order: npc('Are you ready to order?', 'Vous êtes prêts à commander ?', '¿Están listos para pedir?', 'מוכנים להזמין?'),
  // The one real problem of the day.
  onions: npc("Here's your chicken — with onions!", 'Voici votre poulet — avec des oignons !', 'Aquí tiene su pollo — ¡con cebolla!', 'הנה העוף שלך — עם בצל!'),
  whatOrdered: npc("Oh no, I'm so sorry! What did you order?", 'Oh non, je suis vraiment désolé ! Qu’avez-vous commandé ?', '¡Ay, lo siento muchísimo! ¿Qué pidió?', 'אוי לא, אני מצטער מאוד! מה הזמנת?'),
  rightOne: npc("Of course — I'll bring the right one right away.", 'Bien sûr — je vous apporte le bon tout de suite.', 'Claro — le traigo el correcto enseguida.', 'כמובן — אביא את הנכון מיד.'),
  // The jump in time is a transition: shown in the app language, never spoken.
  okay: { ...npc('Is everything okay?', 'Tout va bien ?', '¿Va todo bien?', 'הכל בסדר?'), cue: ['מאוחר יותר…', 'Later…'] as Copy },
  enjoyed: npc('So glad you enjoyed it. Here you are. Thank you!', 'Ravi que ça vous ait plu. Voici. Merci !', 'Me alegro de que les gustara. Aquí tienen. ¡Gracias!', 'שמח שנהניתם. בבקשה. תודה!'),
  andYou: npc("Hi! I'm from here. And you?", 'Salut ! Je suis d’ici. Et toi ?', '¡Hola! Soy de aquí. ¿Y tú?', 'היי! אני מכאן. ואתה?'),
  today: npc('Nice! What did you do today?', 'Sympa ! Tu as fait quoi aujourd’hui ?', '¡Qué bien! ¿Qué hiciste hoy?', 'יפה! מה עשית היום?'),
  liked: npc('Did you like it?', 'Tu as aimé ?', '¿Te gustó?', 'אהבת?'),
  next: npc('So, where are you going next?', 'Alors, tu vas où après ?', 'Bueno, ¿a dónde vas después?', 'אז לאן אתה נוסע אחרי זה?'),
  howLongThere: npc('Wow! How long will you be there?', 'Waouh ! Tu restes combien de temps ?', '¡Guau! ¿Cuánto tiempo vas a estar allí?', 'וואו! כמה זמן תהיה שם?'),
  tooFar: npc('Really? I think Vietnam is too far.', 'Vraiment ? Moi, je pense que le Vietnam, c’est trop loin.', '¿De verdad? Yo creo que Vietnam está muy lejos.', 'באמת? אני חושב שווייטנאם רחוקה מדי.'),
  thatsTrue: npc("Ha! That's true.", 'Ha ! C’est vrai.', '¡Ja! Es verdad.', 'חה! זה נכון.'),
  goingHome: npc("Me? I'm going home. Have a great trip!", 'Moi ? Je rentre chez moi. Bon voyage !', '¿Yo? Me voy a casa. ¡Buen viaje!', 'אני? אני חוזר הביתה. נסיעה טובה!'),
  // Two questions in one breath, every word known: one "Yes, thank you." answers both.
  room: npc('Good evening! Is everything okay with your room? And breakfast tomorrow — is seven okay for you?', 'Bonsoir ! Tout va bien avec votre chambre ? Et le petit-déjeuner demain — sept heures, ça va ?', '¡Buenas noches! ¿Va todo bien con su habitación? ¿Y el desayuno mañana — a las siete está bien?', 'ערב טוב! הכל בסדר עם החדר? וארוחת הבוקר מחר — שבע מתאים לך?'),
  howWasDay: npc('Perfect. And how was your day?', 'Parfait. Et c’était comment, votre journée ?', 'Perfecto. ¿Y cómo estuvo su día?', 'מצוין. ואיך היה היום שלך?'),
  goodNight: npc('So glad! Good night.', 'Ravi ! Bonne nuit.', '¡Me alegro! Buenas noches.', 'שמח לשמוע! לילה טוב.'),
  seeYou: npc('See you tomorrow!', 'À demain !', '¡Nos vemos mañana!', 'נתראה מחר!'),
} as const;

/** One decision: the other person's line, the chunk that decides it (and the context around it), the answer and the
 *  lines that do not fit — one or two, of a different intent; never a line that would also work, and never a line that
 *  tells what is still to come (a wrong line is one the day already used, or a verified-prior line with no fact of the
 *  day in it). `aside`: what the other person says next and the learner's acknowledgement — played, never chosen. */
interface TurnSpec {
  id: string; scene: string; line: NpcLine; core: L3; wrapper?: L3; answer: Say; wrong: Say[];
  aside?: { line: NpcLine; reply: L4 | SpecItem };
}

export const TURNS: readonly TurnSpec[] = [
  // 🌅 START THE DAY
  { id: 'key', scene: 'morning', line: LINE.key, core: ['Do you have your key', 'Vous avez votre clé', 'Tiene su llave'], wrapper: ['Good morning', 'Bonjour', 'Buenos días'], answer: KEY, wrong: [RESERVATION] },
  { id: 'need', scene: 'morning', line: LINE.need, core: ['Do you need anything', 'Vous avez besoin de quelque chose', 'Necesita algo'], answer: MAP, wrong: [I_KNOW] },
  // 🚕 GET AROUND
  { id: 'where-to', scene: 'taxi', line: LINE.whereTo, core: ['Where to', 'Où allez-vous', 'A dónde va'], answer: TO_ADDRESS, wrong: [ONE_TICKET] },
  { id: 'how-long', scene: 'taxi', line: LINE.howLong, core: ['How long are you here for', 'Vous êtes ici pour combien de temps', 'Cuánto tiempo está aquí'], answer: TWO_WEEKS, wrong: [AT_HOTEL], aside: { line: LINE.fare, reply: OKAY_THANKS } },
  { id: 'here-okay', scene: 'taxi', line: LINE.hereOkay, core: ['Is here okay', 'Ici, ça va', 'Aquí está bien'], wrapper: ['We are almost there', 'On est presque arrivés', 'Ya casi llegamos'], answer: STOP_KEEP, wrong: [TWO_WEEKS] },
  // 🍽️ EAT & FIX IT — the dish is a surprise until it is served
  { id: 'reservation', scene: 'meal', line: LINE.reservation, core: ['Do you have a reservation', 'Vous avez une réservation', 'Tiene reserva'], answer: TABLE, wrong: [KEY] },
  { id: 'order', scene: 'meal', line: LINE.order, core: ['ready to order', 'prêts à commander', 'listos para pedir'], answer: CHICKEN, wrong: [TABLE] },
  { id: 'onions', scene: 'meal', line: LINE.onions, core: ['with onions', 'avec des oignons', 'con cebolla'], wrapper: ["Here's your chicken", 'Voici votre poulet', 'Aquí tiene su pollo'], answer: NOT_ORDERED, wrong: [DELICIOUS] },
  { id: 'what-ordered', scene: 'meal', line: LINE.whatOrdered, core: ['What did you order', 'Qu’avez-vous commandé', 'Qué pidió'], wrapper: ["I'm so sorry", 'je suis vraiment désolé', 'lo siento muchísimo'], answer: NO_ONIONS, wrong: [NOT_ORDERED], aside: { line: LINE.rightOne, reply: NO_PROBLEM_THANKS } },
  { id: 'okay', scene: 'meal', line: LINE.okay, core: ['Is everything okay', 'Tout va bien', 'Va todo bien'], answer: DELICIOUS_BILL, wrong: [CHICKEN, TABLE] },
  // 🌆 A REAL CONVERSATION — answered, and kept going
  { id: 'and-you', scene: 'chat', line: LINE.andYou, core: ["I'm from here. And you", 'Je suis d’ici. Et toi', 'Soy de aquí. ¿Y tú'], answer: FROM_ISRAEL, wrong: [TO_ADDRESS] },
  { id: 'today', scene: 'chat', line: LINE.today, core: ['What did you do today', 'Tu as fait quoi aujourd’hui', 'Qué hiciste hoy'], wrapper: ['Nice', 'Sympa', 'Qué bien'], answer: WENT, wrong: [TOMORROW] },
  { id: 'liked', scene: 'chat', line: LINE.liked, core: ['Did you like it', 'Tu as aimé', 'Te gustó'], answer: GREAT, wrong: [HOSTEL] },
  { id: 'next', scene: 'chat', line: LINE.next, core: ['where are you going next', 'tu vas où après', 'a dónde vas después'], answer: VIETNAM, wrong: [WENT] },
  { id: 'how-long-there', scene: 'chat', line: LINE.howLongThere, core: ['How long will you be there', 'Tu restes combien de temps', 'Cuánto tiempo vas a estar allí'], wrapper: ['Wow', 'Waouh', 'Guau'], answer: THERE_TWO_WEEKS, wrong: [AFTER_THAT] },
  { id: 'too-far', scene: 'chat', line: LINE.tooFar, core: ['I think Vietnam is too far', 'je pense que le Vietnam, c’est trop loin', 'Yo creo que Vietnam está muy lejos'], wrapper: ['Really', 'Vraiment', 'De verdad'], answer: DONT_THINK, wrong: [GREAT] },
  // The learner keeps the conversation going: nobody asks — they ask back.
  { id: 'ask-back', scene: 'chat', line: LINE.thatsTrue, core: ["That's true", 'C’est vrai', 'Es verdad'], answer: ASK_BACK, wrong: [WENT] },
  // 🌙 END THE DAY
  { id: 'room', scene: 'night', line: LINE.room, core: ['Is everything okay with your room? And breakfast tomorrow — is seven okay for you', 'Tout va bien avec votre chambre ? Et le petit-déjeuner demain — sept heures, ça va', 'Va todo bien con su habitación? ¿Y el desayuno mañana — a las siete está bien'], wrapper: ['Good evening', 'Bonsoir', 'Buenas noches'], answer: YES_THANKS, wrong: [TWO_WEEKS] },
  { id: 'how-was-day', scene: 'night', line: LINE.howWasDay, core: ['how was your day', 'c’était comment, votre journée', 'cómo estuvo su día'], wrapper: ['Perfect', 'Parfait', 'Perfecto'], answer: GOOD, wrong: [TOMORROW], aside: { line: LINE.goodNight, reply: THANKS_GOOD_NIGHT } },
];

/** The five moments: what frames them (context, never answer data), the recap line and the line each one ends on. */
const SCENE_IMAGES: Record<string, string> = {
  morning: 'images/mission08/how-can-help.jpg',
  taxi: 'images/mission29/taxi-evening.jpg',
  meal: 'images/mission15/waiter.jpg',
  chat: 'images/mission20/chat.jpg',
  night: 'images/mission08/how-can-help.jpg',
};

export const SCENES: readonly { id: string; dialogue: string; icon: string; label: Copy; understood: Copy; art: string; cast: string; closing: NpcLine; receipt: Copy }[] = [
  { id: 'morning', dialogue: 'fin-morning', icon: '🌅', label: ['בוקר', 'Morning'], understood: ['התחלת את היום', 'Started the day'], art: '🏨', cast: 'hotel-check-in', closing: LINE.greatDay, receipt: ['🌅 התחלת את היום.', '🌅 Started the day.'] },
  { id: 'taxi', dialogue: 'fin-taxi', icon: '🚕', label: ['מונית', 'Taxi'], understood: ['הגעת לאן שצריך', 'Got around'], art: '🚕', cast: 'taxi', closing: LINE.enjoy, receipt: ['🚕 הגעת לאן שצריך.', '🚕 Got around.'] },
  // Never announced: the stage stays a neutral 🍽️ meal, before and after the dish.
  { id: 'meal', dialogue: 'fin-lunch', icon: '🍽️', label: ['ארוחה', 'Meal'], understood: ['הזמנת ותיקנת בעיה', 'Ordered and fixed a problem'], art: '🍴', cast: 'restaurant-meal', closing: LINE.enjoyed, receipt: ['🍽️ הזמנת ותיקנת בעיה.', '🍽️ Ordered and fixed a problem.'] },
  { id: 'chat', dialogue: 'fin-chat', icon: '🌆', label: ['שיחה', 'Chat'], understood: ['ניהלת שיחה אמיתית', 'Had a real conversation'], art: '🌆', cast: 'small-talk', closing: LINE.goingHome, receipt: ['🌆 ניהלת שיחה אמיתית.', '🌆 Had a real conversation.'] },
  { id: 'night', dialogue: 'fin-evening', icon: '🌙', label: ['לילה', 'Night'], understood: ['סיימת את היום', 'Finished the day'], art: '🏨', cast: 'hotel-check-in', closing: LINE.seeYou, receipt: ['🌙 סיימת את היום.', '🌙 Finished the day.'] },
];

/* ── the canonical record (the transcript after the pass, the video) ──────────────────────────────── */

const sayOf = (s: Say) => you(s.item, s.say ? { say: s.say } : {});
const ackOf = (reply: L4 | SpecItem) => ('id' in reply ? you(reply) : you(tool('thank-you'), { say: reply }));
export const CD_SCENES: SceneSpec[] = SCENES.map((s) => ({
  id: s.dialogue,
  cold: true,
  receipt: s.receipt,
  lines: [...TURNS.filter((t) => t.scene === s.id).flatMap((t) => [t.line, sayOf(t.answer), ...(t.aside ? [t.aside.line, ackOf(t.aside.reply)] : [])]), s.closing],
}));

/* ── the plan the one step plays, and the finale ───────────────────────────────────────────────────── */

const IX: Record<MissionLang, 0 | 1 | 2> = { en: 0, fr: 1, es: 2 };
const T = (c: Copy) => ({ he: c[0], en: c[1] });

/** ✅ YOU'RE READY — the capstone's own result: a headline, one line, the five moments. No score, no percentage. */
export const READY_TITLE: Copy = ['✅ אתה מוכן', "✅ YOU'RE READY"];
export const READY_BODY: Copy = ['עברת יום שלם בחו״ל — לבד.', 'You handled a complete day abroad on your own.'];

export function completeDayPlan(lang: MissionLang): NoSubtitlesPlan {
  const i = IX[lang];
  const option = (s: Say): NsOption => ({ id: s.key, itemId: `${lang}.${s.item.id}`, text: (s.say ?? s.item.t)[i], intent: s.intent });
  const turn = (t: TurnSpec): NsTurn => ({
    id: t.id, scene: t.scene, line: spokenLine(t.line.t, lang), core: t.core[i], ...(t.wrapper ? { wrapper: t.wrapper[i] } : {}),
    asks: t.answer.intent, options: [option(t.answer), ...t.wrong.map(option)], correct: t.answer.key,
    ...(t.line.cue ? { cue: T(t.line.cue) } : {}),
    ...(t.aside ? { aside: { line: spokenLine(t.aside.line.t, lang), reply: ('id' in t.aside.reply ? t.aside.reply.t : t.aside.reply)[i] } } : {}),
  });
  const scenes: NsScene[] = SCENES.map((s) => ({
    id: s.id, icon: s.icon, label: T(s.label), understood: T(s.understood), art: { emoji: s.art, image: SCENE_IMAGES[s.id] }, cast: s.cast, closing: spokenLine(s.closing.t, lang),
  }));
  return {
    id: 'complete-day',
    subtitles: true,
    scenes,
    turns: TURNS.map(turn),
    mix: [],
    handoff: true,
    copy: {
      slow: T(['🐢 שוב, לאט', '🐢 Again, slowly']),
      rescue: T(['💡 מה זה אומר', '💡 What it means']),
      resultTitle: T(READY_TITLE),
      resultBody: T(READY_BODY),
    },
  };
}

/** The finale the summary step shows: the five moments are the plan's own scenes. */
export const READY_FINALE: Finale = {
  title: T(READY_TITLE),
  body: T(READY_BODY),
  moments: SCENES.map((s) => ({ icon: s.icon, label: T(s.understood) })),
};

/** Lines offered only as lines that do not fit (so the mission's sentences include them). */
const WRONG_ONLY: SpecItem[] = [RESERVATION, I_KNOW, ONE_TICKET, AT_HOTEL, DELICIOUS, HOSTEL, AFTER_THAT, TOMORROW].map((s) => s.item);

/** After the opening card: the day, the video when one is approved, ✅ YOU'RE READY. Nothing else. */
const steps = (lang: MissionLang): BootcampStep[] => [{ kind: 'rehearsal', plan: completeDayPlan(lang) }, { kind: 'video', mode: 'again' }, { kind: 'summary', finale: READY_FINALE }];

export const COMPLETE_DAY: MissionSpec = {
  day: 29,
  title: ['יום שלם לבד בחו״ל', 'A Complete Day Abroad Alone'],
  icon: '🎖️',
  numbered: true,
  intro: [['יום שלם, מהבוקר עד הלילה — לבד.', 'A whole day, morning to night — on your own.']],
  cta: ['מתחילים את היום', 'Start the day'],
  scenes: CD_SCENES,
  hear: [],
  extra: WRONG_ONLY,
  steps,
};
