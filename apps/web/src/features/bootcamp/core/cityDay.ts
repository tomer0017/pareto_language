import type { LocalizedText } from '@ready/content-schema';
import { fromItems, itemOf, npc, spokenLine, you, type Copy, type L4, type MissionLang, type MissionSpec, type NpcLine, type SceneSpec, type SpecItem } from '../author.js';
import { SCAN_SKILL, type CityCapability, type CityFact, type CityPlan, type CitySkill, type CityStop, type CityStopId, type DetailSwap, type FixUnit, type MeaningOption, type MeaningTask, type RepairUnit, type RunTurn, type SayOption, type SayTask, type ScanCapability, type ScanTask } from '../cityCheckpoint.js';
import type { BootcampStep } from '../types.js';
import { DAY18_ITEMS } from '../day18.js';
import { DAY18_FR_ITEMS } from '../fr/day18.js';
import { DAY18_ES_ITEMS } from '../es/day18.js';
import { FIXING_PROBLEMS } from './fixingProblems.js';
import { FUTURE_PLANS } from './futurePlans.js';
import { OPINIONS } from './opinions.js';
import { PAST_EVENTS } from './pastEvents.js';
import { SMALL_TALK } from './smallTalk.js';

/**
 * Mission 24 — CHECKPOINT: City & Conversation. "Can this learner handle a day in the city without
 * freezing?" One connected day — 🚉 get around → 🧭 talk to locals → 🍝 fix a problem → 💬 catch up —
 * run as an ADAPTIVE checkpoint (`cityCheckpoint.ts`):
 *
 *   ⚡ CITY SCAN → 🩹 QUICK FIX (only the misses) → 🗺️ CITY RUN (the four scenes, once) → 🔀 CITY MIX
 *   (new details) → 🔧 FINAL FIX (only what is still unresolved) → ✅ CITY READY.
 *
 * The four scenes are LOCKED (wording, order, roles). The learner says ONLY lines Missions 11 and
 * 19–23 taught — same id, same wording; in the mix and the repairs a taught line carries ONE changed
 * detail (`DetailSwap`), every detail verified prior per language (mission24.test.ts). Every wrong option
 * is a taught line that does not fit the moment. Nothing is taught on a clean path: no card, no deck, no
 * grammar. The meanings below are app-language interface copy, never a translation of the line.
 *
 * "should" / "devriez" / "debería" is in the locked local's two lines, and Missions 01–23 never teach it.
 * So it is never TESTED: the scan's recommendation check is "It's free." (free = no cost, the Mission 23
 * sense), and the first recommendation line of the run carries one tiny non-blocking chip — 💡 Recommendation
 * — that names the function, never the word. Comprehension-only context: it adds nothing to prior learning.
 */

const EN = DAY18_ITEMS;
const FR = DAY18_FR_ITEMS;
const ES = DAY18_ES_ITEMS;
/** A Mission 19 sentence (same id, same wording). */
const known = (id: string): SpecItem => fromItems(id, EN, FR, ES);
const T = (c: Copy): LocalizedText => ({ he: c[0], en: c[1] });
const IX: Record<MissionLang, 0 | 1 | 2> = { en: 0, fr: 1, es: 2 };
type L3 = readonly [en: string, fr: string, es: string];

/* ── the learner's taught lines ───────────────────────────────────────────────────────────────── */

const ONE_TICKET = known('phrase.trans.one-ticket');
const SINGLE = known('phrase.trans.single');
const WHICH_PLATFORM = known('phrase.trans.which-platform');
const DOES_STOP = known('phrase.trans.does-stop');
const LIKE_A_LOT = itemOf(SMALL_TALK, 'phrase.talk.i-like-it');
const LIKE_A_LOT_SAY: L4 = ['Yes, I like it a lot.', 'Oui, j’aime beaucoup.', 'Sí, me gusta mucho.', 'כן, אני מאוד אוהב.'];
const NICE_TALKING = itemOf(SMALL_TALK, 'phrase.talk.nice-talking');
const RECOMMEND = itemOf(SMALL_TALK, 'phrase.talk.recommend-place');
const TOO_EXPENSIVE = itemOf(OPINIONS, 'phrase.opin.i-think-expensive');
const BECAUSE = itemOf(OPINIONS, 'phrase.opin.because');
const LETS_DO_IT = itemOf(OPINIONS, 'phrase.opin.lets-do-it');
const NOT_SURE = itemOf(OPINIONS, 'phrase.opin.not-sure');
const NOT_SURE_TIRED: L4 = ["Maybe. I'm not sure — I'm tired.", 'Peut-être. Je ne suis pas sûr — je suis fatigué.', 'Quizás. No estoy seguro — estoy cansado.', 'אולי. אני לא בטוח — אני עייף.'];
const MAYBE_NOT_SURE: L4 = ["Maybe. I'm not sure.", 'Peut-être. Je ne suis pas sûr.', 'Quizás. No estoy seguro.', 'אולי. אני לא בטוח.'];
const NOT_ORDERED = itemOf(FIXING_PROBLEMS, 'phrase.fix.not-ordered');
const I_ORDERED = itemOf(FIXING_PROBLEMS, 'phrase.fix.i-ordered');
const NO_PROBLEM = itemOf(FIXING_PROBLEMS, 'phrase.fix.no-problem-thanks');
const CHARGED_TWICE = itemOf(FIXING_PROBLEMS, 'phrase.fix.charged-twice');
const CAN_YOU_FIX = itemOf(FIXING_PROBLEMS, 'phrase.fix.can-you-fix');
const I_WENT = itemOf(PAST_EVENTS, 'phrase.past.i-went');
const WAS_GREAT = itemOf(PAST_EVENTS, 'phrase.past.it-was-great');
const WAS_GOOD = itemOf(PAST_EVENTS, 'phrase.past.it-was-good');
const I_STAYED = itemOf(PAST_EVENTS, 'phrase.past.i-stayed');
const GOING_TO = itemOf(FUTURE_PLANS, 'phrase.future.going-to-vietnam');
const ILL_BE_THERE = itemOf(FUTURE_PLANS, 'phrase.future.ill-be-there');
const AFTER_THAT = itemOf(FUTURE_PLANS, 'phrase.future.after-that');
const WHERE_NEXT = itemOf(FUTURE_PLANS, 'phrase.future.where-next');
const ASK_BACK_SAY: L4 = ['And you? Where are you going next?', 'Et toi ? Tu vas où après ?', '¿Y tú? ¿A dónde vas después?', 'ואתה? לאן אתה נוסע אחרי זה?'];

/* ── the locked conversation (EN · FR · ES · HE) — the other people's lines ──────────────────── */

const S1_HEADED = npc('Hello! Where are you headed?', 'Bonjour ! Vous allez où ?', '¡Hola! ¿A dónde va?', 'שלום! לאן אתה נוסע?', 'fast');
const S1_SINGLE = npc('Single or return?', 'Aller simple ou aller-retour ?', '¿Solo ida o ida y vuelta?', 'הלוך או הלוך-חזור?', 'fast');
const S1_FARE = npc("That's three euros. It leaves every ten minutes.", 'Ça fait trois euros. Ça part toutes les dix minutes.', 'Son tres euros. Sale cada diez minutos.', 'זה שלושה יורו. יוצא כל עשר דקות.');
const S1_PLATFORM = npc('Platform two. Straight ahead.', 'Quai numéro deux. Tout droit.', 'Andén número dos. Todo recto.', 'רציף שתיים. ישר קדימה.');
const S1_STOPS = npc("Yes — it's three stops. I'll tell you when.", 'Oui — c’est à trois arrêts. Je vous dirai quand.', 'Sí — son tres paradas. Le aviso cuándo.', 'כן — זה שלוש תחנות. אני אגיד לך מתי.');
const S2_WELCOME = npc('Welcome! Do you like it here?', 'Bienvenue ! Ça vous plaît ici ?', '¡Bienvenido! ¿Le gusta este lugar?', 'ברוך הבא! אתה אוהב את המקום?');
const S2_BOAT = npc("You should take the boat tour. It's fifty euros.", 'Vous devriez faire le tour en bateau. C’est cinquante euros.', 'Debería hacer el paseo en barco. Son cincuenta euros.', 'כדאי לך לעשות את הסיור בסירה. זה חמישים יורו.');
const S2_OLD_TOWN = npc("Really? Then you should try the old town. It's free.", 'Vraiment ? Alors vous devriez essayer la vieille ville. C’est gratuit.', '¿De verdad? Entonces debería visitar el casco antiguo. Es gratis.', 'באמת? אז כדאי לך לנסות את העיר העתיקה. זה בחינם.');
const S2_MAMA_ROSA = npc("Of course — try 'Mama Rosa', in the old town. It's very good.", 'Bien sûr — essayez « Mama Rosa », dans la vieille ville. C’est très bon.', 'Claro — pruebe «Mama Rosa», en el casco antiguo. Es muy bueno.', "בטח — תנסה את 'מאמא רוזה', בעיר העתיקה. מאוד טוב שם.");
const S3_STEAK = npc("Here's your meal — one steak!", 'Voici votre plat — un steak !', 'Aquí tiene su plato — ¡un filete!', 'הנה הארוחה שלך — סטייק אחד!', 'fast');
const S3_WHAT = npc("Oh no, I'm so sorry! What did you order?", 'Oh non, je suis vraiment désolé ! Qu’avez-vous commandé ?', '¡Ay, lo siento muchísimo! ¿Qué pidió?', 'אוי לא, אני מצטער מאוד! מה הזמנת?');
const S3_RIGHT_ONE = npc("Of course — I'll bring the right one right away.", 'Bien sûr — je vous apporte le bon tout de suite.', 'Claro — le traigo el correcto enseguida.', 'כמובן — אביא את הנכון מיד.');
const S3_DESSERT = npc('Thank you for your patience. Dessert is on the house!', 'Merci de votre patience. Le dessert est offert par la maison !', 'Gracias por su paciencia. ¡El postre corre por cuenta de la casa!', 'תודה על הסבלנות. הקינוח על חשבון הבית!');
const S4_YESTERDAY = npc('Hey! Where were you yesterday?', 'Salut ! Tu étais où hier ?', '¡Hola! ¿Dónde estuviste ayer?', 'היי! איפה היית אתמול?', 'fast');
const S4_LIKE = npc('Did you like it?', 'Tu as aimé ?', '¿Te gustó?', 'אהבת?');
const S4_NEXT = npc('So, where are you going next?', 'Alors, tu vas où après ?', 'Bueno, ¿a dónde vas después?', 'אז לאן אתה נוסע אחרי זה?');
const S4_HOW_LONG = npc('Wow! How long will you be there?', 'Waouh ! Tu restes combien de temps ?', '¡Guau! ¿Cuánto tiempo vas a estar allí?', 'וואו! כמה זמן תהיה שם?');
const S4_MISS = npc("Already! We'll miss you.", 'Déjà ! Tu vas nous manquer.', '¡Ya! Te vamos a echar de menos.', 'כבר! נתגעגע אליך.');
const S4_COMING = npc("Me? I'm going home. Are you coming?", 'Moi ? Je rentre chez moi. Tu viens ?', '¿Yo? Me voy a casa. ¿Vienes?', 'אני? אני חוזר הביתה. אתה בא?');
const S4_SIX = npc('Great! See you at six!', 'Super ! À six heures !', '¡Genial! ¡Nos vemos a las seis!', 'מעולה! נתראה בשש!');

/* ── the run: every learner turn, its wrong options (taught lines that do not fit) and its cue ─── */

interface TurnSpec { id: string; stop: CityStopId; cue: NpcLine; skill: CitySkill; answer: SpecItem; say?: L4; wrong: [SpecItem, SpecItem]; hint: Copy; gloss?: Copy }
/** The one contextual chip of the run: the FUNCTION of the local's first "You should…" line — no word, no grammar. */
const RECOMMENDATION_GLOSS: Copy = ['💡 המלצה', '💡 Recommendation'];
const TURNS: readonly TurnSpec[] = [
  { id: 'r.headed', stop: 'transport', cue: S1_HEADED, skill: 'ticket', answer: ONE_TICKET, wrong: [DOES_STOP, WHICH_PLATFORM], hint: ['🧭 שואלים לאן אתה נוסע.', '🧭 They’re asking where you’re headed.'] },
  { id: 'r.single', stop: 'transport', cue: S1_SINGLE, skill: 'ticket', answer: SINGLE, wrong: [WHICH_PLATFORM, ONE_TICKET], hint: ['🎫 שואלים איזה כרטיס: לכיוון אחד, או הלוך וחזור.', '🎫 They’re asking which ticket: one way, or there and back.'] },
  { id: 'r.fare', stop: 'transport', cue: S1_FARE, skill: 'route', answer: WHICH_PLATFORM, wrong: [SINGLE, ONE_TICKET], hint: ['🚉 שילמת. עכשיו צריך למצוא את הרכבת.', '🚉 You’ve paid. Now you need to find the train.'] },
  { id: 'r.platform', stop: 'transport', cue: S1_PLATFORM, skill: 'route', answer: DOES_STOP, wrong: [WHICH_PLATFORM, SINGLE], hint: ['🏛️ מצאת את הרציף — ואתה רוצה להגיע למוזיאון.', '🏛️ You found the platform — and you want to get to the museum.'] },
  { id: 'r.welcome', stop: 'locals', cue: S2_WELCOME, skill: 'recommendation', answer: LIKE_A_LOT, say: LIKE_A_LOT_SAY, wrong: [NICE_TALKING, GOING_TO], hint: ['❤️ שואלים אם אתה אוהב את המקום.', '❤️ They’re asking if you like it here.'] },
  { id: 'r.boat', stop: 'locals', cue: S2_BOAT, skill: 'recommendation', answer: TOO_EXPENSIVE, wrong: [BECAUSE, WAS_GOOD], hint: ['💶 מציעים לך סיור בסירה — חמישים יורו. מה דעתך?', '💶 They suggest a boat tour — fifty euros. What do you think?'], gloss: RECOMMENDATION_GLOSS },
  { id: 'r.old-town', stop: 'locals', cue: S2_OLD_TOWN, skill: 'recommendation', answer: RECOMMEND, wrong: [TOO_EXPENSIVE, GOING_TO], hint: ['💡 העיר העתיקה בחינם — ואתה עוד מחפש מקום לאכול.', '💡 The old town is free — and you still want a place to eat.'] },
  { id: 'r.steak', stop: 'problem', cue: S3_STEAK, skill: 'problem', answer: NOT_ORDERED, wrong: [NO_PROBLEM, CHARGED_TWICE], hint: ['🥩 הביאו לך סטייק — ואתה הזמנת פסטה.', '🥩 They brought you a steak — and you ordered pasta.'] },
  { id: 'r.what', stop: 'problem', cue: S3_WHAT, skill: 'problem', answer: I_ORDERED, wrong: [NOT_ORDERED, CHARGED_TWICE], hint: ['🧾 שואלים מה הזמנת.', '🧾 They’re asking what you ordered.'] },
  { id: 'r.right-one', stop: 'problem', cue: S3_RIGHT_ONE, skill: 'problem', answer: NO_PROBLEM, wrong: [CAN_YOU_FIX, NOT_ORDERED], hint: ['🍝 מביאים לך את המנה הנכונה, מיד.', '🍝 They’re bringing you the right dish, right away.'] },
  { id: 'r.yesterday', stop: 'catch-up', cue: S4_YESTERDAY, skill: 'past', answer: I_WENT, wrong: [GOING_TO, ILL_BE_THERE], hint: ['🕘 שואלים איפה היית אתמול.', '🕘 They’re asking where you were yesterday.'] },
  { id: 'r.like', stop: 'catch-up', cue: S4_LIKE, skill: 'past', answer: WAS_GREAT, wrong: [I_STAYED, GOING_TO], hint: ['🙂 שואלים אם נהנית שם.', '🙂 They’re asking if you liked it.'] },
  { id: 'r.next', stop: 'catch-up', cue: S4_NEXT, skill: 'future', answer: GOING_TO, wrong: [I_WENT, ILL_BE_THERE], hint: ['✈️ שואלים לאן אתה ממשיך.', '✈️ They’re asking where you’re going next.'] },
  { id: 'r.how-long', stop: 'catch-up', cue: S4_HOW_LONG, skill: 'future', answer: ILL_BE_THERE, wrong: [AFTER_THAT, GOING_TO], hint: ['⏳ שואלים כמה זמן תהיה שם.', '⏳ They’re asking how long you’ll be there.'] },
  { id: 'r.miss', stop: 'catch-up', cue: S4_MISS, skill: 'ask-back', answer: WHERE_NEXT, say: ASK_BACK_SAY, wrong: [I_WENT, WAS_GOOD], hint: ['💬 ענית על הכל — עכשיו תורך לשאול.', '💬 You’ve answered everything — now it’s your turn to ask.'] },
  { id: 'r.coming', stop: 'catch-up', cue: S4_COMING, skill: 'uncertainty', answer: NOT_SURE, say: NOT_SURE_TIRED, wrong: [BECAUSE, WAS_GREAT], hint: ['🤷 מזמינים אותך — ואתה עייף ולא בטוח.', '🤷 They’re inviting you — and you’re tired and not sure.'] },
];

/** The four scenes, exactly as locked — the mission's conversation (transcript, Listen after the pass). The day
 *  itself is played by the checkpoint (`cityDayPlan`), where every turn is a real decision. */
const scene = (id: string, receipt: Copy, stop: CityStopId, closing: NpcLine): SceneSpec => ({
  id, cold: true, receipt,
  lines: [...TURNS.filter((t) => t.stop === stop).flatMap((t) => [t.cue, you(t.answer, t.say ? { say: t.say } : {})]), closing],
});
export const CITY_SCENES: SceneSpec[] = [
  scene('cold-transport', ['🚉 להתנייד', '🚉 Get around'], 'transport', S1_STOPS),
  scene('cold-chat', ['🧭 לדבר עם מקומיים', '🧭 Talk to locals'], 'locals', S2_MAMA_ROSA),
  scene('cold-problem', ['🍝 לפתור בעיה', '🍝 Fix a problem'], 'problem', S3_DESSERT),
  scene('cold-hostel', ['💬 להתעדכן', '💬 Catch up'], 'catch-up', S4_SIX),
];

/* ── the scan, the quick fix, the mix and the final fix ──────────────────────────────────────── */

const ASKING: Copy = ['מה שואלים אותך?', 'What are they asking you?'];
const TELLING: Copy = ['מה אומרים לך?', 'What are they telling you?'];
type Opt = readonly [id: string, emoji: string, he: string, en: string];
interface MeaningSpec { cue: NpcLine; question: Copy; options: readonly [Opt, Opt, Opt] }

const TICKET_OPTIONS: MeaningSpec['options'] = [['ticket-kind', '🎫', 'איזה סוג כרטיס אתה רוצה', 'Which kind of ticket you want'], ['platform', '🚉', 'מאיזה רציף זה יוצא', 'Which platform it leaves from'], ['pay', '💳', 'איך תשלם', 'How you will pay']];
const ORDER_OPTIONS: MeaningSpec['options'] = [['ordered', '🧾', 'מה הזמנת', 'What you ordered'], ['dessert', '🍰', 'אם אתה רוצה קינוח', 'Whether you want dessert'], ['pay', '💳', 'איך תשלם', 'How you will pay']];

/** The scan: the other person's locked lines, nothing taught first — what are they asking / saying? */
const SCAN: Record<ScanCapability, MeaningSpec> = {
  'transport-type': { cue: S1_SINGLE, question: ASKING, options: TICKET_OPTIONS },
  schedule: {
    cue: npc('It leaves every ten minutes.', 'Ça part toutes les dix minutes.', 'Sale cada diez minutos.', 'יוצא כל עשר דקות.'), question: TELLING,
    options: [['every', '⏱️', 'יוצאת רכבת כל 10 דקות', 'There’s a train every 10 minutes'], ['takes', '⏳', 'הנסיעה לוקחת 10 דקות', 'The ride takes 10 minutes'], ['at-ten', '🕙', 'היא יוצאת בשעה 10', 'It leaves at 10 o’clock']],
  },
  // The locked line's own last sentence — free = NO COST. The trap is the other sense of "free" (available).
  recommendation: {
    cue: npc("It's free.", 'C’est gratuit.', 'Es gratis.', 'זה בחינם.'), question: TELLING,
    options: [['no-cost', '💰', 'זה לא עולה כסף', 'It costs nothing'], ['available', '🕒', 'האדם פנוי', 'The person is available'], ['expensive', '💶', 'זה עולה הרבה', 'It costs a lot']],
  },
  'ordered-item': { cue: S3_WHAT, question: ASKING, options: ORDER_OPTIONS },
  'past-location': {
    cue: S4_YESTERDAY, question: ASKING,
    options: [['yesterday', '🕘', 'איפה היית אתמול', 'Where you were yesterday'], ['next', '✈️', 'לאן אתה נוסע אחר כך', 'Where you’re going next'], ['now', '📍', 'איפה אתה עכשיו', 'Where you are right now']],
  },
  'future-duration': {
    cue: S4_HOW_LONG, question: ASKING,
    options: [['how-long', '⏳', 'כמה זמן תהיה שם', 'How long you’ll be there'], ['where', '✈️', 'לאן אתה נוסע', 'Where you’re going'], ['been', '🕘', 'כמה זמן אתה כבר כאן', 'How long you’ve been here']],
  },
};

/** The quick fix: the scan's line with its meaning (a card), then ONE fresh line with the same function. */
const FIX: Record<ScanCapability, { meaning: Copy; check: MeaningSpec }> = {
  'transport-type': {
    meaning: ['🎫 שואלים איזה כרטיס אתה רוצה: לכיוון אחד, או הלוך וחזור.', '🎫 They’re asking which ticket you want: one way, or there and back.'],
    check: { cue: npc('To the airport? Single or return?', 'Pour l’aéroport ? Aller simple ou aller-retour ?', '¿Al aeropuerto? ¿Solo ida o ida y vuelta?', 'לשדה התעופה? הלוך או הלוך-חזור?'), question: ASKING, options: TICKET_OPTIONS },
  },
  schedule: {
    meaning: ['⏱️ אומרים כל כמה זמן יש רכבת: כל עשר דקות, שוב ושוב.', '⏱️ They’re saying how often there’s a train: every ten minutes, again and again.'],
    check: {
      cue: npc('It leaves every fifteen minutes.', 'Ça part toutes les quinze minutes.', 'Sale cada quince minutos.', 'יוצא כל חמש עשרה דקות.'), question: TELLING,
      options: [['every', '⏱️', 'יוצאת רכבת כל 15 דקות', 'There’s a train every 15 minutes'], ['takes', '⏳', 'הנסיעה לוקחת 15 דקות', 'The ride takes 15 minutes'], ['once', '🕒', 'היא יוצאת פעם אחת, בעוד 15 דקות', 'It leaves once, in 15 minutes']],
    },
  },
  recommendation: {
    meaning: ['💰 זה בחינם: זה לא עולה כסף — לא משלמים.', '💰 It’s free: it costs nothing — you don’t pay.'],
    check: {
      cue: npc("Try the market. It's very good, and it's free.", 'Essayez le marché. C’est très bon, et c’est gratuit.', 'Pruebe el mercado. Es muy bueno, y es gratis.', 'תנסה את השוק. הוא מאוד טוב, וזה בחינם.'), question: TELLING,
      options: [['no-cost', '💰', 'השוק לא עולה כסף', 'The market costs nothing'], ['available', '🕒', 'הם פנויים לבוא איתך לשוק', 'They’re available to come to the market with you'], ['expensive', '💶', 'השוק יקר', 'The market is expensive']],
    },
  },
  'ordered-item': {
    meaning: ['🧾 המלצר שואל מה הזמנת מלכתחילה.', '🧾 The waiter is asking what you ordered in the first place.'],
    check: { cue: npc('Sorry — what did you order? The fish?', 'Désolé — qu’avez-vous commandé ? Le poisson ?', 'Lo siento — ¿qué pidió? ¿El pescado?', 'סליחה — מה הזמנת? את הדג?'), question: ASKING, options: ORDER_OPTIONS },
  },
  'past-location': {
    meaning: ['🕘 שואלים איפה היית אתמול — מה שכבר היה, לא התוכניות שלך.', '🕘 They’re asking where you were yesterday — what already happened, not your plans.'],
    check: {
      cue: npc('Hey! Where were you today?', 'Salut ! Tu étais où aujourd’hui ?', '¡Hola! ¿Dónde estuviste hoy?', 'היי! איפה היית היום?'), question: ASKING,
      options: [['today', '🕘', 'איפה היית היום', 'Where you were today'], ['tomorrow', '✈️', 'לאן אתה נוסע מחר', 'Where you’re going tomorrow'], ['now', '📍', 'איפה אתה עכשיו', 'Where you are right now']],
    },
  },
  'future-duration': {
    meaning: ['⏳ שואלים לכמה זמן אתה נוסע לשם.', '⏳ They’re asking how long you’ll stay there.'],
    check: {
      cue: npc('Hanoi? How long will you be there?', 'À Hanoï ? Tu restes combien de temps ?', '¿Hanói? ¿Cuánto tiempo vas a estar allí?', 'האנוי? כמה זמן תהיה שם?'), question: ASKING,
      options: [['how-long', '⏳', 'כמה זמן תהיה שם', 'How long you’ll be there'], ['leaving', '🗓️', 'מתי אתה יוצא לדרך', 'When you’re leaving'], ['been', '🕘', 'כמה זמן אתה כבר כאן', 'How long you’ve been here']],
    },
  },
};

/** A taught line with one changed detail, per language ([from, to] as written in each language). */
interface Swap { frame: SpecItem; from: L3; to: L3; he: string }
const swap = (frame: SpecItem, from: L3, to: L3, he: string): Swap => ({ frame, from, to, he });
type Line = SpecItem | { item: SpecItem; say: L4 } | Swap;
const AIRPORT: L3 = ['the airport', 'l’aéroport', 'el aeropuerto'];
const BEACH: L3 = ['the beach', 'la plage', 'la playa'];
const CENTRE: L3 = ['the centre', 'le centre', 'el centro'];
const OLD_TOWN_PAST: L3 = ['the old town', 'dans la vieille ville', 'al casco antiguo'];
const VIETNAM: L3 = ['Vietnam', 'au Vietnam', 'a Vietnam'];

interface MixSpec { id: string; skill: CitySkill; cue: NpcLine; answer: Line; wrong: [Line, Line]; fact?: [emoji: string, he: string, en: string]; before?: Swap; hint: Copy }
const MIX: readonly MixSpec[] = [
  {
    id: 'x.ticket', skill: 'ticket', fact: ['✈️', 'אתה נוסע לשדה התעופה', 'You’re going to the airport'],
    cue: npc('Good evening! Where are you headed?', 'Bonsoir ! Vous allez où ?', '¡Buenas noches! ¿A dónde va?', 'ערב טוב! לאן אתה נוסע?'),
    answer: swap(ONE_TICKET, CENTRE, AIRPORT, 'כרטיס אחד לשדה התעופה, בבקשה.'),
    wrong: [ONE_TICKET, swap(DOES_STOP, ['the museum', 'au musée', 'el museo'], ['the airport', 'à l’aéroport', 'el aeropuerto'], 'זה עוצר בשדה התעופה?')],
    hint: ['🧭 שואלים לאן אתה נוסע.', '🧭 They’re asking where you’re headed.'],
  },
  {
    id: 'x.recommend', skill: 'recommendation',
    cue: npc("Look — the market. It's very good, and it's free. What do you think?", 'Regarde — le marché. C’est très bon, et c’est gratuit. Tu en penses quoi ?', 'Mira — el mercado. Es muy bueno, y es gratis. ¿Qué te parece?', 'תראה — השוק. הוא מאוד טוב, וזה בחינם. מה דעתך?'),
    answer: LETS_DO_IT, wrong: [TOO_EXPENSIVE, ILL_BE_THERE],
    hint: ['💡 מציעים לך משהו טוב, בחינם.', '💡 They suggest something good — and free.'],
  },
  {
    id: 'x.problem', skill: 'problem', fact: ['🧾', 'הזמנת: עוף', 'You ordered: chicken'],
    cue: npc("Oh, I'm sorry! What did you order?", 'Oh, je suis désolé ! Qu’avez-vous commandé ?', '¡Ay, lo siento! ¿Qué pidió?', 'אוי, אני מצטער! מה הזמנת?'),
    answer: swap(I_ORDERED, ['the pasta', 'les pâtes', 'la pasta'], ['the chicken', 'le poulet', 'el pollo'], 'הזמנתי את העוף.'),
    wrong: [I_ORDERED, NO_PROBLEM],
    hint: ['🧾 שואלים מה הזמנת.', '🧾 They’re asking what you ordered.'],
  },
  {
    id: 'x.past', skill: 'past', fact: ['🏖️', 'הבוקר: בים', 'This morning: the beach'],
    cue: npc('Hi! Where were you this morning?', 'Salut ! Tu étais où ce matin ?', '¡Hola! ¿Dónde estuviste esta mañana?', 'היי! איפה היית הבוקר?'),
    answer: swap(I_WENT, OLD_TOWN_PAST, ['the beach', 'à la plage', 'a la playa'], 'הלכתי לים.'),
    wrong: [swap(GOING_TO, VIETNAM, ['the beach', 'à la plage', 'a la playa'], 'אני הולך לים.'), I_WENT],
    hint: ['🕘 שואלים איפה היית הבוקר.', '🕘 They’re asking where you were this morning.'],
  },
  {
    id: 'x.future', skill: 'future', fact: ['🇦🇷', 'הבא: ארגנטינה · שבוע', 'Next: Argentina · one week'],
    before: swap(GOING_TO, VIETNAM, ['Argentina', 'en Argentine', 'a Argentina'], 'אני נוסע לארגנטינה.'),
    cue: npc('Argentina! How long will you be there?', 'En Argentine ! Tu restes combien de temps ?', '¡Argentina! ¿Cuánto tiempo vas a estar allí?', 'ארגנטינה! כמה זמן תהיה שם?'),
    answer: swap(ILL_BE_THERE, ['two weeks', 'deux semaines', 'dos semanas'], ['one week', 'une semaine', 'una semana'], 'אני אהיה שם שבוע.'),
    wrong: [ILL_BE_THERE, swap(I_WENT, OLD_TOWN_PAST, ['Argentina', 'en Argentine', 'a Argentina'], 'הייתי בארגנטינה.')],
    hint: ['⏳ שואלים כמה זמן תהיה שם.', '⏳ They’re asking how long you’ll be there.'],
  },
  {
    id: 'x.unsure', skill: 'uncertainty',
    cue: npc("I'm going to Hanoi tomorrow morning. Are you coming?", 'Je vais à Hanoï demain matin. Tu viens ?', 'Voy a Hanói mañana por la mañana. ¿Vienes?', 'אני נוסע להאנוי מחר בבוקר. אתה בא?'),
    answer: { item: NOT_SURE, say: MAYBE_NOT_SURE },
    wrong: [swap(I_WENT, OLD_TOWN_PAST, ['Hanoi', 'à Hanoï', 'a Hanói'], 'הייתי בהאנוי.'), WAS_GREAT],
    hint: ['🤷 מזמינים אותך — ועוד לא החלטת.', '🤷 They’re inviting you — and you haven’t decided.'],
  },
];

/** The final fix: a reminder, then ONE fresh check — per skill still unresolved (never a replay). */
interface RepairSpec extends MixSpec { reminder: Copy }
const REPAIR: readonly RepairSpec[] = [
  {
    id: 'f.ticket', skill: 'ticket', fact: ['🏖️', 'אתה נוסע לחוף', 'You’re going to the beach'], reminder: ['🎫 בתחנה שואלים לאן אתה נוסע — ובתשובה מבקשים כרטיס.', '🎫 At the station they ask where you’re headed — and you answer by asking for a ticket.'],
    cue: npc('Hi! Where are you headed?', 'Bonjour ! Où allez-vous ?', '¡Buenos días! ¿A dónde va?', 'היי! לאן אתה נוסע?'),
    answer: swap(ONE_TICKET, CENTRE, BEACH, 'כרטיס אחד לחוף, בבקשה.'), wrong: [swap(ONE_TICKET, CENTRE, AIRPORT, 'כרטיס אחד לשדה התעופה, בבקשה.'), WHICH_PLATFORM],
    hint: ['🧭 שואלים לאן אתה נוסע.', '🧭 They’re asking where you’re headed.'],
  },
  {
    id: 'f.route', skill: 'route', fact: ['🎫', 'יש לך כרטיס. עכשיו צריך למצוא את הרכבת.', 'You have your ticket. Now find your train.'], reminder: ['🚉 קודם כרטיס — אחר כך מוצאים את הרכבת שלך.', '🚉 First the ticket — then you find your train.'],
    cue: npc('Here you go. It leaves every twenty minutes.', 'Voilà. Ça part toutes les vingt minutes.', 'Aquí tiene. Sale cada veinte minutos.', 'בבקשה. יוצא כל עשרים דקות.'),
    answer: WHICH_PLATFORM, wrong: [SINGLE, ONE_TICKET],
    hint: ['🚉 יש לך כרטיס — איפה הרכבת?', '🚉 You have your ticket — where’s the train?'],
  },
  {
    id: 'f.recommend', skill: 'recommendation', fact: ['🍽️', 'אתה רעב ומחפש מקום טוב לאכול', 'You’re hungry and looking for a good place to eat'], reminder: ['💡 רוצה מקום טוב? מבקשים ממקומי המלצה.', '💡 Want a good place? Ask a local to recommend one.'],
    cue: npc('Hi! Can I help you?', 'Bonjour ! Je peux vous aider ?', '¡Hola! ¿Le puedo ayudar?', 'היי! אפשר לעזור לך?'),
    answer: RECOMMEND, wrong: [swap(I_ORDERED, ['the pasta', 'les pâtes', 'la pasta'], ['the chicken', 'le poulet', 'el pollo'], 'הזמנתי את העוף.'), LETS_DO_IT],
    hint: ['🙂 שואלים אם אפשר לעזור.', '🙂 They’re asking if they can help.'],
  },
  {
    id: 'f.problem', skill: 'problem', fact: ['🧾', 'הזמנת: דג', 'You ordered: fish'], reminder: ['🧾 הגיעה מנה אחרת ממה שהזמנת? אומרים את זה, בנימוס.', '🧾 A different dish from your order? Say so, politely.'],
    cue: npc("Here's your meal — the chicken!", 'Voici votre plat — le poulet !', 'Aquí tiene su plato — ¡el pollo!', 'הנה המנה שלך — העוף!'),
    answer: NOT_ORDERED, wrong: [NO_PROBLEM, WAS_GREAT],
    hint: ['🍗 הביאו עוף — ואתה הזמנת דג.', '🍗 They brought chicken — and you ordered fish.'],
  },
  {
    id: 'f.past', skill: 'past', fact: ['🛍️', 'אתמול: השוק', 'Yesterday: the market'], reminder: ['🕘 שואלים על מה שכבר היה — עונים במה שעשית.', '🕘 They’re asking about what already happened — answer with what you did.'],
    cue: npc('And yesterday? Where were you?', 'Et hier ? Tu étais où ?', '¿Y ayer? ¿Dónde estuviste?', 'ואתמול? איפה היית?'),
    answer: swap(I_WENT, OLD_TOWN_PAST, ['the market', 'au marché', 'al mercado'], 'הלכתי לשוק.'),
    wrong: [swap(GOING_TO, VIETNAM, ['the market', 'au marché', 'al mercado'], 'אני הולך לשוק.'), swap(ILL_BE_THERE, ['two weeks', 'deux semaines', 'dos semanas'], ['one week', 'une semaine', 'una semana'], 'אני אהיה שם שבוע.')],
    hint: ['🕘 שואלים איפה היית אתמול.', '🕘 They’re asking where you were yesterday.'],
  },
  {
    id: 'f.future', skill: 'future', fact: ['🇹🇭', 'הבא: תאילנד', 'Next: Thailand'], reminder: ['✈️ שואלים על מה שעוד יהיה — לאן אתה ממשיך מכאן.', '✈️ They’re asking about what’s next — where you go from here.'],
    cue: S4_NEXT,
    answer: swap(GOING_TO, VIETNAM, ['Thailand', 'en Thaïlande', 'a Tailandia'], 'אני נוסע לתאילנד.'),
    wrong: [swap(I_WENT, OLD_TOWN_PAST, ['Thailand', 'en Thaïlande', 'a Tailandia'], 'הייתי בתאילנד.'), swap(ILL_BE_THERE, ['two weeks', 'deux semaines', 'dos semanas'], ['one week', 'une semaine', 'una semana'], 'אני אהיה שם שבוע.')],
    hint: ['✈️ שואלים לאן אתה ממשיך.', '✈️ They’re asking where you’re going next.'],
  },
  {
    id: 'f.ask-back', skill: 'ask-back', reminder: ['💬 ענית? עכשיו שאל בחזרה — ככה שיחה ממשיכה.', '💬 Answered? Now ask back — that’s how a conversation keeps going.'],
    before: swap(ILL_BE_THERE, ['two weeks', 'deux semaines', 'dos semanas'], ['one week', 'une semaine', 'una semana'], 'אני אהיה שם שבוע.'),
    cue: npc('Wow! Great!', 'Waouh ! Super !', '¡Guau! ¡Genial!', 'וואו! מעולה!'),
    answer: { item: WHERE_NEXT, say: ASK_BACK_SAY }, wrong: [WAS_GOOD, TOO_EXPENSIVE],
    hint: ['💬 עכשיו תורך לשאול.', '💬 Now it’s your turn to ask.'],
  },
  {
    id: 'f.unsure', skill: 'uncertainty', fact: ['😴', 'אתה עייף, ועוד לא החלטת', 'You’re tired and haven’t decided'], reminder: ['🤷 מזמינים אותך ואתה לא בטוח? אפשר פשוט להגיד את זה.', '🤷 Invited and not sure? You can simply say so.'],
    cue: npc("I'm going to the beach tonight. Are you coming?", 'Je vais à la plage ce soir. Tu viens ?', 'Voy a la playa esta noche. ¿Vienes?', 'אני הולך לים הערב. אתה בא?'),
    answer: { item: NOT_SURE, say: MAYBE_NOT_SURE }, wrong: [swap(I_WENT, OLD_TOWN_PAST, ['the beach', 'à la plage', 'a la playa'], 'הלכתי לים.'), WAS_GREAT],
    hint: ['🤷 מזמינים אותך — ואתה לא בטוח.', '🤷 They’re inviting you — and you’re not sure.'],
  },
];

/** Every taught sentence the checkpoint says or offers — as an answer, a wrong option, or the frame of a changed detail. */
const CITY_SENTENCES: SpecItem[] = (() => {
  const of = (l: Line): SpecItem => ('frame' in l ? l.frame : 'item' in l ? l.item : l);
  const all = [...TURNS.flatMap((t) => [t.answer, ...t.wrong]), ...[...MIX, ...REPAIR].flatMap((m) => [m.answer, ...m.wrong, ...(m.before ? [m.before] : [])].map(of))];
  return all.filter((it, k) => all.findIndex((x) => x.id === it.id) === k);
})();

/* ── the plan, in one language ────────────────────────────────────────────────────────────────── */

const STOPS: readonly { id: CityStopId; icon: string; label: Copy; facts: [string, string, string][]; closing: NpcLine }[] = [
  { id: 'transport', icon: '🚉', label: ['להתנייד', 'Get around'], facts: [['🎯', 'מרכז העיר · המוזיאון', 'The city centre · the museum']], closing: S1_STOPS },
  { id: 'locals', icon: '🧭', label: ['לדבר עם מקומיים', 'Talk to locals'], facts: [['💶', 'תקציב קטן', 'A small budget'], ['🍽️', 'מחפש מקום טוב לאכול', 'Looking for a good place to eat']], closing: S2_MAMA_ROSA },
  { id: 'problem', icon: '🍝', label: ['לפתור בעיה', 'Fix a problem'], facts: [['🧾', 'הזמנת: פסטה', 'You ordered: pasta']], closing: S3_DESSERT },
  { id: 'catch-up', icon: '💬', label: ['להתעדכן', 'Catch up'], facts: [['🕘', 'אתמול: העיר העתיקה', 'Yesterday: the old town'], ['✈️', 'הבא: וייטנאם · שבועיים', 'Next: Vietnam · two weeks'], ['😴', 'עייף', 'Tired']], closing: S4_SIX },
];

const CAPABILITY_ROWS: readonly { id: CityCapability; icon: string; label: Copy }[] = [
  { id: 'transport', icon: '🚉', label: ['להתנייד בעיר', 'Get around'] },
  { id: 'recommendation', icon: '🧭', label: ['לדבר ולקבל המלצות', 'Talk & get recommendations'] },
  { id: 'problem', icon: '🍝', label: ['לפתור בעיה', 'Fix a problem'] },
  { id: 'past', icon: '🕘', label: ['לספר מה קרה', 'Talk about what happened'] },
  { id: 'future', icon: '✈️', label: ['לספר מה הלאה', 'Talk about what’s next'] },
  { id: 'conversation', icon: '💬', label: ['להמשיך את השיחה', 'Keep the conversation going'] },
];

export function cityDayPlan(lang: MissionLang): CityPlan {
  const i = IX[lang];
  const spoken = (l: NpcLine) => ({ ...spokenLine(l.t, lang), ...(l.fast ? { pace: 'fast' as const } : {}) });
  const meaning = (id: string, skill: CitySkill, m: MeaningSpec): MeaningTask => ({
    kind: 'meaning', id, skill, cue: spoken(m.cue), question: T(m.question), correct: m.options[0][0],
    options: m.options.map(([oid, emoji, he, en]): MeaningOption => ({ id: oid, emoji, label: { he, en } })),
  });
  const swapped = (s: Swap): { text: string; en: string; swap: DetailSwap } => {
    const frame = s.frame.t[i];
    if (!frame.includes(s.from[i]) || !s.frame.t[0].includes(s.from[0])) throw new Error(`[city] "${s.from[i]}" is not in "${frame}"`);
    return { text: frame.replace(s.from[i], s.to[i]), en: s.frame.t[0].replace(s.from[0], s.to[0]), swap: { frameItemId: `${lang}.${s.frame.id}`, from: s.from[i], to: s.to[i] } };
  };
  const option = (l: Line): SayOption => {
    if ('frame' in l) {
      const w = swapped(l);
      return { id: `${l.frame.id}~${l.to[0]}`, itemId: `${lang}.${l.frame.id}`, text: w.text, meaning: { he: l.he, en: w.en }, swap: w.swap };
    }
    const it = 'item' in l ? l.item : l;
    const t: L4 = 'say' in l ? l.say : it.t;
    return { id: it.id, itemId: `${lang}.${it.id}`, text: t[i], meaning: { he: t[3], en: t[0] } };
  };
  const fact = (f: [string, string, string]): CityFact => ({ emoji: f[0], text: { he: f[1], en: f[2] } });
  const say = (m: MixSpec): SayTask => {
    const answer = option(m.answer);
    return {
      kind: 'say', id: m.id, skill: m.skill, cue: spoken(m.cue), options: [answer, ...m.wrong.map(option)], correct: answer.id, hint: T(m.hint),
      ...(m.fact ? { fact: fact(m.fact) } : {}), ...(m.before ? { before: swapped(m.before).text } : {}),
    };
  };
  const turn = (t: TurnSpec): RunTurn => {
    const answer = option(t.say ? { item: t.answer, say: t.say } : t.answer);
    return { kind: 'say', id: t.id, stop: t.stop, skill: t.skill, cue: spoken(t.cue), options: [answer, ...t.wrong.map(option)], correct: answer.id, hint: T(t.hint), ...(t.gloss ? { gloss: T(t.gloss) } : {}) };
  };

  const scan: ScanTask[] = (Object.entries(SCAN) as [ScanCapability, MeaningSpec][]).map(([cap, m]) => ({ ...meaning(`s.${cap}`, SCAN_SKILL[cap], m), capability: cap }));
  const fix: FixUnit[] = scan.map((s) => ({ capability: s.capability, meaning: T(FIX[s.capability].meaning), check: meaning(`q.${s.capability}`, s.skill, FIX[s.capability].check) }));
  const stops: CityStop[] = STOPS.map((s) => ({ id: s.id, icon: s.icon, label: T(s.label), facts: s.facts.map(fact), closing: spoken(s.closing) }));
  const repair: RepairUnit[] = REPAIR.map((r) => ({ skill: r.skill, reminder: T(r.reminder), check: say(r) }));

  return {
    id: 'city-day',
    scan, fix, stops,
    run: TURNS.map(turn),
    mix: MIX.map(say),
    repair,
    capabilities: CAPABILITY_ROWS.map((c) => ({ id: c.id, icon: c.icon, label: T(c.label) })),
    copy: {
      scan: T(['⚡ סריקת עיר', '⚡ CITY SCAN']),
      fix: T(['🩹 תיקון מהיר', '🩹 QUICK FIX']),
      run: T(['🗺️ סיבוב בעיר', '🗺️ CITY RUN']),
      mix: T(['🔀 מיקס עירוני — אותה עיר, פרטים חדשים', '🔀 CITY MIX — same city, new details']),
      repair: T(['🔧 תיקון אחרון', '🔧 FINAL FIX']),
      readyTitle: T(['🗺️ מוכן לעיר', '🗺️ CITY READY']),
      readyBody: T(['עברת יום שלם בעיר: התניידת, דיברת עם מקומיים, פתרת בעיה, סיפרת מה היה ומה הלאה — והשיחה המשיכה.', 'You handled a whole day in the city: you got around, talked to locals, fixed a problem, said what happened and what’s next — and kept the conversation going.']),
      fixed: T(['תוקן בדרך', 'Fixed during the run']),
      practice: T(['שווה עוד סיבוב', 'Worth one more round']),
      slow: T(['🐢 שוב, לאט', '🐢 Again, slowly']),
    },
  };
}

/** The journey after the opening card: the checkpoint, then the summary. No video, no receipt, no teaching step. */
const citySteps = (lang: MissionLang): BootcampStep[] => [{ kind: 'cityCheckpoint', plan: cityDayPlan(lang) }, { kind: 'summary' }];

export const CITY_CONVERSATION: MissionSpec = {
  day: 23,
  title: ['נקודת ביקורת: עיר ושיחה', 'CHECKPOINT: City & Conversation'],
  icon: '🏙️',
  intro: [
    ['יום אחד בעיר — בלי שיעור. רק לראות שאתה מסתדר.', 'One day in the city — no lesson. Just seeing that you can handle it.'],
    ['⚡ סריקה קצרה ← 🗺️ ארבע תחנות ← 🔀 מיקס. מה שצריך חיזוק מתוקן בדרך — רק הוא.', '⚡ A short scan → 🗺️ four stops → 🔀 a mix. Whatever needs it is fixed on the way — only that.'],
    ['🚉 ← 🧭 ← 🍝 ← 💬', '🚉 → 🧭 → 🍝 → 💬'],
  ],
  cta: ['לצאת לעיר', 'Head into the city'],
  scenes: CITY_SCENES,
  hear: [],
  extra: CITY_SENTENCES,
  steps: citySteps,
};
