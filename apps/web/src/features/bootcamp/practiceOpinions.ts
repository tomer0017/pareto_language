import type { Copy, L3, L4, MissionLang } from './author.js';
import { kit } from './practiceV1.js';
import type { BootcampStep, MatchTile } from './types.js';

/**
 * Mission 23 — Opinions, Feelings & Reactions: A REAL SOCIAL DECISION, defined ONCE for English, French and Spanish.
 * A friend suggests a tour; the learner HEARS A SUGGESTION → GIVES AN OPINION → DISAGREES → GIVES A REASON →
 * HESITATES → DECIDES. The locked conversation is `core/opinions.ts`.
 *
 *   the briefing → 🎟️ PICK A TOUR (two tours, every fact "?" until the friend says it) → 🚤 the boat tour: "I think
 *   it's too expensive." → what does your friend think? → "I don't think so." → why? "Because it's only one hour." →
 *   👎 → 🚶 the walking tour: "free" — what does it mean here? → are you coming? "Maybe. I'm not sure." → ✅ come on:
 *   "Okay, let's do it." → the conversation (once, supported) → no help (5) → the video → the final: ANOTHER PLAN (5)
 *   → 🎟️ PICK A TOUR.
 *
 * Rules kept here:
 *   - five production tools, the social arc OPINION → DISAGREE → REASON → MAYBE → YES: I think it's too expensive. ·
 *     I don't think so. · Because it's only one hour. · Maybe. I'm not sure. · Okay, let's do it. — the reusable core
 *     of the hesitation is "Maybe. I'm not sure."; "— I'm tired" is its reason, said in the conversation only;
 *   - secondary lines: "Yes, I like it." (verified prior: EN / ES as a chunk, FR word by word with the like sense —
 *     a confidence moment in the conversation, no card, no drill) · "At six? That's strange." (a card and the
 *     conversation) · "I'm tired" (inside its card and the conversation);
 *   - the friend's lines are COMPREHENSION: their cards, two semantic taps (what does your friend think? · "free"
 *     here), and the questions the tools answer — never a production drill;
 *   - the information gap: every fact on the board comes from the friend, so it stays "?" until heard (or, for the
 *     boat's hour, until the learner uses it as a reason); artwork counts as information;
 *   - SAME FORM ≠ SAME MEANING: EN "free" is prior only as AVAILABLE ("Are you free today?", Missions 12, 16) — this
 *     mission's NO-COST "free" is taught on its card and checked against that other sense (WORD_SENSES);
 *   - no grammar, no builder, no Flex, no vocabulary deck; the final is verified prior + this mission's own words.
 *
 * Coverage: `mission23Coverage.ts`, enforced by `mission23.test.ts`.
 * All French and Spanish wording: AI linguistic review completed; native review still recommended.
 */

/**
 * Artwork: one boat scene and reused walking/social scenes (docs/MISSION23_ASSET_MANIFEST.md). No picture may carry a fact before the friend says it (the price, the hour, free, 06:00, two hours, the
 * heat), and no exact data (an amount, a time, a duration, a reaction) is ever artwork — the board draws it.
 */
type M23Slot = 'boat-tour' | 'walking-tour' | 'friend-discussion' | 'decision';
export const M23_SLOTS: Record<M23Slot, { emoji: string; image?: string }> = {
  'boat-tour': { emoji: '🚤', image: 'images/mission23/boat-tour.jpg' },
  'walking-tour': { emoji: '🚶', image: 'images/mission21/hanoi.jpg' },
  'friend-discussion': { emoji: '💬', image: 'images/mission20/chat.jpg' },
  decision: { emoji: '✅', image: 'images/mission20/chat.jpg' },
};
/** Result picture only — never a choice, never a card. */
export const M23_PROPS: Record<'pick-a-tour', { emoji: string; image?: string }> = {
  'pick-a-tour': { emoji: '🎟️' },
};
const look23 = (x: { emoji: string; image?: string }): { emoji: string } | { image: string } => (x.image ? { image: x.image } : { emoji: x.emoji });

/* The locked conversation (EN · FR · ES · HE support), line by line — the friend's lines… */
export const N_BOAT: L4 = ['Look — a boat tour, fifty euros. What do you think?', 'Regarde — un tour en bateau, cinquante euros. Tu en penses quoi ?', 'Mira — un paseo en barco, cincuenta euros. ¿Qué te parece?', 'תראה — סיור בסירה, חמישים יורו. מה אתה חושב?'];
export const N_GOOD_PRICE: L4 = ["Really? I think it's a good price.", 'Vraiment ? Moi, je pense que c’est un bon prix.', '¿De verdad? Yo creo que es un buen precio.', 'באמת? אני חושב שזה מחיר טוב.'];
export const N_WHY: L4 = ['Why?', 'Pourquoi ?', '¿Por qué?', 'למה?'];
export const N_WALKING: L4 = ["That's true. Look at this one — a walking tour. Do you like it?", 'C’est vrai. Regarde celui-ci — une visite à pied. Ça te plaît ?', 'Es verdad. Mira este — un paseo a pie. ¿Te gusta?', 'נכון. תראה את זה — סיור רגלי. מוצא חן בעיניך?'];
export const N_FREE_SIX: L4 = ["It's free. But it starts at six in the morning.", 'C’est gratuit. Mais ça commence à six heures du matin.', 'Es gratis. Pero empieza a las seis de la mañana.', 'זה בחינם. אבל זה מתחיל בשש בבוקר.'];
export const N_HEAT: L4 = ["It's because of the heat. Are you coming?", 'C’est à cause de la chaleur. Tu viens ?', 'Es por el calor. ¿Vienes?', 'זה בגלל החום. אתה בא?'];
export const N_COME_ON: L4 = ["Come on — it's only two hours, and it's free.", 'Allez — c’est seulement deux heures, et c’est gratuit.', 'Venga — son solo dos horas, y es gratis.', 'נו — זה רק שעתיים, וזה בחינם.'];
export const N_GREAT: L4 = ['Great! See you at six!', 'Super ! À six heures !', '¡Genial! ¡Nos vemos a las seis!', 'מעולה! נתראה בשש!'];
/* …and the learner's, as said. */
export const Y_EXPENSIVE: L4 = ["I think it's too expensive.", 'Je pense que c’est trop cher.', 'Creo que es demasiado caro.', 'אני חושב שזה יקר מדי.'];
export const Y_DONT_THINK: L4 = ["I don't think so.", 'Je ne crois pas.', 'No lo creo.', 'לא נראה לי.'];
export const Y_BECAUSE: L4 = ["Because it's only one hour.", 'Parce que c’est seulement une heure.', 'Porque es solo una hora.', 'כי זה רק שעה אחת.'];
export const Y_LIKE: L4 = ['Yes, I like it.', 'Oui, ça me plaît.', 'Sí, me gusta.', 'כן, זה מוצא חן בעיניי.'];
export const Y_STRANGE: L4 = ["At six? That's strange.", 'À six heures ? C’est bizarre.', '¿A las seis? Qué raro.', 'בשש? זה מוזר.'];
export const Y_NOT_SURE: L4 = ["Maybe. I'm not sure — I'm tired.", 'Peut-être. Je ne suis pas sûr — je suis fatigué.', 'Quizás. No estoy seguro — estoy cansado.', 'אולי. אני לא בטוח — אני עייף.'];
export const Y_LETS: L4 = ["Okay, let's do it.", 'D’accord, on y va.', 'Vale, vamos.', 'בסדר, הולכים על זה.'];
/** The reusable core of the hesitation — the canonical line without its reason ("— I'm tired"). */
export const MAYBE_NOT_SURE: L4 = ["Maybe. I'm not sure.", 'Peut-être. Je ne suis pas sûr.', 'Quizás. No estoy seguro.', 'אולי. אני לא בטוח.'];
const l3 = (x: L4): L3 => [x[0], x[1], x[2]];

/* ── 🎟️ PICK A TOUR — two tours; every fact "?" until the friend says it; the decision moves 👎 · 👍 → 🤔 → ✅ ── */

/** The boat: what the learner thinks of it — nothing yet · too expensive (the opinion) · no (after the reason). */
export type BoatView = 'open' | 'expensive' | 'no';
/** The walking tour: nothing yet · you like it · maybe (not sure) · yes — let's do it. */
export type WalkView = 'open' | 'like' | 'maybe' | 'yes';
export interface TourState {
  /** `named` — the tour's identity (its name, its icon) is on the board only once the friend has introduced it. */
  boat: { named: boolean; price: boolean; hour: boolean; friend: boolean; you: BoatView };
  walk: { named: boolean; free: boolean; six: boolean; hours: boolean; you: WalkView };
}
const HEAD = { boat: ['🚤 סיור בסירה', '🚤 Boat tour'], walk: ['🚶 סיור רגלי', '🚶 Walking tour'] } as const satisfies Record<string, Copy>;
/** Before the friend introduces a tour, its column is anonymous: two options, no name, no icon. */
const ANON = { boat: ['1️⃣ אפשרות 1', '1️⃣ Option 1'], walk: ['2️⃣ אפשרות 2', '2️⃣ Option 2'] } as const satisfies Record<string, Copy>;
const ROW = {
  price: { no: ['💶 ?', '💶 ?'], boat: ['💶 50 יורו', '💶 €50'], walk: ['💰 בחינם', '💰 Free'] },
  hour: { no: ['⏱️ ?', '⏱️ ?'], boat: ['⏱️ שעה אחת', '⏱️ 1 hour'], walk: ['⏱️ שעתיים', '⏱️ 2 hours'] },
  six: { no: ['🕕 ?', '🕕 ?'], yes: ['🕕 06:00', '🕕 06:00'] },
  friend: { no: ['🧑 החבר: ?', '🧑 Friend ?'], yes: ['🧑 החבר 👍 מחיר טוב', '🧑 Friend 👍 good price'] },
  boatYou: { open: ['💭 ?', '💭 ?'], expensive: ['💭 יקר מדי', '💭 Too expensive'], no: ['👎 לא', '👎 No'] },
  walkYou: { open: ['💭 ?', '💭 ?'], like: ['👍 מוצא חן בעיניך', '👍 You like it'], maybe: ['🤔 אולי', '🤔 Maybe'], yes: ['✅ הולכים על זה', '✅ Let’s do it'] },
} as const satisfies Record<string, Record<string, Copy>>;

/** The board as plain serialisable data — every fact null until heard. */
export const tourState = (s: TourState) => ({
  boat: { tour: s.boat.named ? ('boat' as const) : null, price: s.boat.price ? 50 : null, hours: s.boat.hour ? 1 : null, friend: s.boat.friend ? ('good-price' as const) : null, you: s.boat.you },
  walk: { tour: s.walk.named ? ('walking' as const) : null, price: s.walk.free ? 0 : null, starts: s.walk.six ? '06:00' : null, hours: s.walk.hours ? 2 : null, you: s.walk.you },
});

/** PICK A TOUR at a given state, as the two-column board the screen draws: the boat ‖ the walking tour. */
export const pickATour = (s: TourState): Copy => {
  const side = (i: 0 | 1): string => {
    const boat = [s.boat.price ? ROW.price.boat[i] : ROW.price.no[i], s.boat.hour ? ROW.hour.boat[i] : ROW.hour.no[i], s.boat.friend ? ROW.friend.yes[i] : ROW.friend.no[i], ROW.boatYou[s.boat.you][i]];
    const walk = [s.walk.free ? ROW.price.walk[i] : ROW.price.no[i], s.walk.six ? ROW.six.yes[i] : ROW.six.no[i], s.walk.hours ? ROW.hour.walk[i] : ROW.hour.no[i], ROW.walkYou[s.walk.you][i]];
    return `${(s.boat.named ? HEAD : ANON).boat[i]}: ${boat.join(' / ')} ‖ ${(s.walk.named ? HEAD : ANON).walk[i]}: ${walk.join(' / ')}`;
  };
  return [side(0), side(1)];
};
const st = (boat: TourState['boat'], walk: TourState['walk']): TourState => ({ boat, walk });
const B0 = { named: false, price: false, hour: false, friend: false, you: 'open' } as const;
const W0 = { named: false, free: false, six: false, hours: false, you: 'open' } as const;
/** The states the mission passes through, in order — a fact appears only once it has been heard. */
export const TOUR_STAGES = {
  start: st(B0, W0),
  offer: st({ ...B0, named: true, price: true }, W0), // "a boat tour, fifty euros"
  opinion: st({ ...B0, named: true, price: true, you: 'expensive' }, W0), // "I think it's too expensive."
  friend: st({ ...B0, named: true, price: true, friend: true, you: 'expensive' }, W0), // "Really? I think it's a good price."
  boatNo: st({ named: true, price: true, hour: true, friend: true, you: 'no' }, W0), // "Because it's only one hour." → 👎
  like: st({ named: true, price: true, hour: true, friend: true, you: 'no' }, { ...W0, named: true, you: 'like' }), // "Do you like it?" — you do
  freeSix: st({ named: true, price: true, hour: true, friend: true, you: 'no' }, { ...W0, named: true, free: true, six: true, you: 'like' }), // "It's free. But it starts at six…"
  maybe: st({ named: true, price: true, hour: true, friend: true, you: 'no' }, { ...W0, named: true, free: true, six: true, you: 'maybe' }), // "Maybe. I'm not sure."
  persuade: st({ named: true, price: true, hour: true, friend: true, you: 'no' }, { named: true, free: true, six: true, hours: true, you: 'maybe' }), // "…only two hours, and it's free."
  done: st({ named: true, price: true, hour: true, friend: true, you: 'no' }, { named: true, free: true, six: true, hours: true, you: 'yes' }), // "Okay, let's do it."
} as const;

/** The parts of a board label, joined: the screen draws the board, the rest is text. */
export const BOARD_SEP = ' ¦ ';
const TITLE: Copy = ['🎟️ לבחור סיור', '🎟️ PICK A TOUR'];
const board = (s: TourState, prompt: Copy): Copy => [`${TITLE[0]}${BOARD_SEP}${pickATour(s)[0]}${BOARD_SEP}${prompt[0]}`, `${TITLE[1]}${BOARD_SEP}${pickATour(s)[1]}${BOARD_SEP}${prompt[1]}`];

/**
 * ANOTHER PLAN — the final: another day, the same social system, a different arc (🤔 MAYBE → 👎 NO → ✅ YES on another
 * plan). Every detail is verified prior in every language (`learnedBefore(lang, 23)`): the museum, tomorrow morning,
 * ten euros, twenty minutes, the beach, near my hotel — or this mission's own words. Shown: only what the friend
 * never says (the museum is twenty minutes) and how the learner feels (tired). Never a canonical fact.
 */
export const anotherPlan: Copy = [
  '🏛️ מוזיאון: ⏱️ 20 דקות / 💭 ? ‖ 🏖️ חוף: 💭 ?',
  '🏛️ Museum: ⏱️ 20 min / 💭 ? ‖ 🏖️ Beach: 💭 ?',
];
/** The final's friend — new lines, known frames (each word verified prior or taught here). */
export const F_MUSEUM: L4 = ['The museum, tomorrow morning — are you coming?', 'Le musée, demain matin — tu viens ?', 'El museo, mañana por la mañana — ¿vienes?', 'המוזיאון, מחר בבוקר — אתה בא?'];
export const F_TEN: L4 = ["Come on — it's only ten euros.", 'Allez — c’est seulement dix euros.', 'Venga — son solo diez euros.', 'נו — זה רק עשרה יורו.'];
export const F_GOOD: L4 = ['Really? Ten euros is a good price.', 'Vraiment ? Dix euros, c’est un bon prix.', '¿De verdad? Diez euros es un buen precio.', 'באמת? עשרה יורו זה מחיר טוב.'];
export const F_BEACH: L4 = ["That's true. And the beach? It's near my hotel.", 'C’est vrai. Et la plage ? C’est près de mon hôtel.', 'Es verdad. ¿Y la playa? Está cerca de mi hotel.', 'נכון. ומה עם החוף? הוא קרוב למלון שלי.'];
/** The final's reason — the same tool, the museum's own fact. */
export const F_TWENTY: L3 = ["Because it's only twenty minutes.", 'Parce que c’est seulement vingt minutes.', 'Porque son solo veinte minutos.'];

/** The ending — the tour picked, another plan handled. Never a score. */
export const PICK_A_TOUR: Copy = [
  `${TITLE[0]}${BOARD_SEP}${pickATour(TOUR_STAGES.done)[0]}${BOARD_SEP}אמרת מה אתה חושב, לא הסכמת, הסברת למה, התלבטת — והחלטת. וגם בתוכנית אחרת.`,
  `${TITLE[1]}${BOARD_SEP}${pickATour(TOUR_STAGES.done)[1]}${BOARD_SEP}You gave an opinion, disagreed, said why, hesitated — and decided. With another plan too.`,
];

/* ── The tiles — semantic (the id is the meaning), captioned in the app language ────────────────── */

/** What does your friend think? — right after the friend's line is heard. */
export const FRIEND_TILES: MatchTile[] = [
  { id: 'good-price', emoji: '👍', caption: { he: 'החבר חושב: מחיר טוב', en: 'Your friend thinks: a good price' } },
  { id: 'too-expensive', emoji: '👎', caption: { he: 'החבר חושב: יקר מדי', en: 'Your friend thinks: too expensive' } },
];
/** "Free" — which meaning here? No cost (this line) ≠ available (Missions 12, 16: "Are you free today?"). */
export const FREE_TILES: MatchTile[] = [
  { id: 'no-cost', emoji: '💰', caption: { he: 'לא עולה כסף', en: 'It costs nothing' } },
  { id: 'available', emoji: '🙋', caption: { he: 'לחבר שלך יש זמן פנוי', en: 'Your friend has time' } },
];

/* Learner sentence ids — four are reused by later checkpoints (24, 30) and keep their id and wording. */
const EXPENSIVE = 'phrase.opin.i-think-expensive';
const DONT_THINK = 'phrase.opin.dont-think-so';
const BECAUSE = 'phrase.opin.because';
const LIKE = 'phrase.opin.i-like-it';
const STRANGE = 'phrase.opin.thats-strange';
const NOT_SURE = 'phrase.opin.not-sure';
const LETS = 'phrase.opin.lets-do-it';
/** What each learner sentence is said as in the conversation — the whole locked line. */
export const SAID: Record<string, L4> = {
  [EXPENSIVE]: Y_EXPENSIVE, [DONT_THINK]: Y_DONT_THINK, [BECAUSE]: Y_BECAUSE, [LIKE]: Y_LIKE, [STRANGE]: Y_STRANGE, [NOT_SURE]: Y_NOT_SURE, [LETS]: Y_LETS,
};
/** What each tool is RETRIEVED as, outside the conversation — "Maybe. I'm not sure." without its reason. */
export const TOOL_SAID: Record<string, L4> = { [EXPENSIVE]: Y_EXPENSIVE, [DONT_THINK]: Y_DONT_THINK, [BECAUSE]: Y_BECAUSE, [NOT_SURE]: MAYBE_NOT_SURE, [LETS]: Y_LETS };
/** The five production tools — OPINION → DISAGREE → REASON → MAYBE → YES; the No Help run is exactly these. */
export const TOOLS = [EXPENSIVE, DONT_THINK, BECAUSE, NOT_SURE, LETS] as const;

export function m23Steps(lang: MissionLang): BootcampStep[] {
  const k = kit(lang);
  const card = (key: string, line: L4, meaning: Copy, s: M23Slot) => ({ line: true, key, t: l3(line), meaning, ...look23(M23_SLOTS[s]) });
  const cards = (label: Copy, intro: Copy, words: ReturnType<typeof card>[]): BootcampStep => k.prime({ label, intro, bigPictures: true, words });
  // Every option is one of the learner's tools, said whole — or, in the final, the reason with the museum's own fact.
  const say = (id: string, ok: boolean) => [id, ok, l3(TOOL_SAID[id]!)] as const;
  const twenty = (ok: boolean) => [BECAUSE, ok, F_TWENTY] as const;
  const tap = (s: TourState, prompt: Copy, tiles: MatchTile[], audio: L4, correct: string): BootcampStep => k.practice({ kind: 'visualMatch', quiet: true, label: board(s, prompt), tiles, rounds: [{ audio, correct }] });
  const S = TOUR_STAGES;
  return [
    // 🚤 THE BOAT TOUR — one screen: the offer, the opinion, the friend, the disagreement, why, the reason.
    cards(['💬 הרעיון הראשון', '💬 The first idea'], board(S.start, ['לחבר שלך יש רעיון. הקש כדי לשמוע.', 'Your friend has an idea. Tap to hear.']), [
      card('opin.line.boat', N_BOAT, ['תראה — סיור בסירה, חמישים יורו. מה אתה חושב? (💭 שואלים לדעתך)', 'Look — a boat tour, fifty euros. What do you think? (💭 they want your opinion)'], 'boat-tour'),
      card('opin.line.expensive', Y_EXPENSIVE, ['אני חושב שזה יקר מדי. (💭 הדעה שלך)', 'I think it’s too expensive. (💭 your opinion)'], 'friend-discussion'),
      card('opin.line.good-price', N_GOOD_PRICE, ['באמת? אני חושב שזה מחיר טוב. (🧑 החבר חושב אחרת: 👍 מחיר טוב)', 'Really? I think it’s a good price. (🧑 your friend thinks differently: 👍 a good price)'], 'friend-discussion'),
      card('opin.line.dont-think', Y_DONT_THINK, ['לא נראה לי. (👎 אתה לא מסכים)', 'I don’t think so. (👎 you don’t agree)'], 'friend-discussion'),
      card('opin.line.why', N_WHY, ['למה? (❓ שואלים מה הסיבה)', 'Why? (❓ they ask for your reason)'], 'friend-discussion'),
      card('opin.line.because', Y_BECAUSE, ['כי זה רק שעה אחת. (הסיבה שלך: ⏱️ רק שעה — ב־50 יורו)', 'Because it’s only one hour. (your reason: ⏱️ only one hour — for €50)'], 'boat-tour'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.offer, ['💭 שואלים לדעתך. מה אתה אומר?', '💭 They want your opinion. What do you say?']), rounds: [
      { prompt: 'reply.opin.boat-offer', options: [say(EXPENSIVE, true), say(BECAUSE, false), say(DONT_THINK, false)] },
    ] }),
    tap(S.opinion, ['🧑 מה החבר חושב? שמע — והקש.', '🧑 What does your friend think? Listen — and tap.'], FRIEND_TILES, N_GOOD_PRICE, 'good-price'),
    k.practice({ kind: 'quickReply', label: board(S.friend, ['🧑 החבר לא מסכים איתך. ואתה?', '🧑 Your friend doesn’t agree with you. And you?']), rounds: [
      { prompt: 'reply.opin.good-price', options: [say(DONT_THINK, true), say(BECAUSE, false)] },
    ] }),
    k.practice({ kind: 'quickReply', label: board(S.friend, ['❓ ועכשיו: למה?', '❓ And now: why?']), rounds: [
      { prompt: 'reply.opin.why', options: [say(BECAUSE, true), say(DONT_THINK, false)] },
    ] }),
    // 🚶 THE WALKING TOUR — one screen: another tour, free, six, the heat, are you coming, maybe.
    cards(['💬 הרעיון השני', '💬 The second idea'], board(S.boatNo, ['🚤 לא. לחבר יש עוד רעיון. הקש כדי לשמוע.', '🚤 No. Your friend has another idea. Tap to hear.']), [
      card('opin.line.walking', N_WALKING, ['נכון. תראה את זה — סיור רגלי. מוצא חן בעיניך? (🧑 החבר מסכים — ומראה סיור אחר)', 'That’s true. Look at this one — a walking tour. Do you like it? (🧑 your friend agrees — and shows another tour)'], 'walking-tour'),
      card('opin.line.free-six', N_FREE_SIX, ['זה בחינם. אבל זה מתחיל בשש בבוקר. (💰 לא עולה כסף — 🕕 אבל מוקדם מאוד)', 'It’s free. But it starts at six in the morning. (💰 it costs nothing — 🕕 but very early)'], 'walking-tour'),
      card('opin.line.strange', Y_STRANGE, ['בשש? זה מוזר. (😬 תגובה קצרה: ממש מוקדם)', 'At six? That’s strange. (😬 a quick reaction: that’s really early)'], 'friend-discussion'),
      card('opin.line.heat', N_HEAT, ['זה בגלל החום. אתה בא? (☀️ הסיבה: החום · 🙋 שואלים אם אתה מצטרף)', 'It’s because of the heat. Are you coming? (☀️ the reason: the heat · 🙋 are you joining them?)'], 'friend-discussion'),
      card('opin.line.not-sure', Y_NOT_SURE, ['אולי. אני לא בטוח — אני עייף. (🤔 עוד לא החלטת — 🥱 והסיבה)', 'Maybe. I’m not sure — I’m tired. (🤔 you haven’t decided — 🥱 and why)'], 'decision'),
    ]),
    tap(S.like, ['💰 מה זה אומר כאן? שמע — והקש.', '💰 What does it mean here? Listen — and tap.'], FREE_TILES, N_FREE_SIX, 'no-cost'),
    k.practice({ kind: 'quickReply', label: board(S.freeSix, ['🙋 שואלים אם אתה בא. עוד לא החלטת.', '🙋 They ask if you’re coming. You haven’t decided.']), rounds: [
      { prompt: 'reply.opin.heat-coming', options: [say(NOT_SURE, true), say(EXPENSIVE, false), say(BECAUSE, false)] },
    ] }),
    // ✅ THE DECISION — one screen: the friend's reasons to go, the decision, the goodbye.
    cards(['✅ ההחלטה', '✅ The decision'], board(S.maybe, ['🤔 אולי… החבר מנסה שוב. הקש כדי לשמוע.', '🤔 Maybe… your friend tries again. Tap to hear.']), [
      card('opin.line.come-on', N_COME_ON, ['נו — זה רק שעתיים, וזה בחינם. (🧑 סיבות ללכת: ⏱️ קצר, 💰 בלי כסף)', 'Come on — it’s only two hours, and it’s free. (🧑 reasons to go: ⏱️ short, 💰 no cost)'], 'walking-tour'),
      card('opin.line.lets', Y_LETS, ['בסדר, הולכים על זה. (✅ כן — אני בפנים)', 'Okay, let’s do it. (✅ yes — I’m in)'], 'decision'),
      card('opin.line.great', N_GREAT, ['מעולה! נתראה בשש! (👋 נפגשים בשש)', 'Great! See you at six! (👋 you meet at six)'], 'decision'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.persuade, ['🧑 החבר נותן סיבות ללכת. מה אתה אומר?', '🧑 Your friend gives reasons to go. What do you say?']), rounds: [
      { prompt: 'reply.opin.come-on', options: [say(LETS, true), say(EXPENSIVE, false), say(BECAUSE, false)] },
    ] }),
    k.receipt(board(S.done, ['🚤 לא — 🚶 כן. עכשיו כל השיחה.', '🚤 No — 🚶 yes. Now the whole conversation.'])),
    // THE CONVERSATION — once, supported (translations on).
    k.dialogue('choosing-a-tour'),
    // NO HELP — the five tools at the friend's pace: no meaning, no cards, no board.
    k.practice({ kind: 'quickReply', challenge: true, rounds: [
      { prompt: 'reply.opin.boat-offer', options: [say(EXPENSIVE, true), say(BECAUSE, false), say(DONT_THINK, false)] },
      { prompt: 'reply.opin.good-price', options: [say(DONT_THINK, true), say(BECAUSE, false)] },
      { prompt: 'reply.opin.why', options: [say(BECAUSE, true), say(DONT_THINK, false), say(LETS, false)] },
      { prompt: 'reply.opin.heat-coming', options: [say(NOT_SURE, true), say(EXPENSIVE, false), say(BECAUSE, false)] },
      { prompt: 'reply.opin.come-on', options: [say(LETS, true), say(EXPENSIVE, false), say(BECAUSE, false)] },
    ] }),
    // THE PAYOFF — the scene (the video, where one exists)…
    { kind: 'video', mode: 'again' },
    // …then THE FINAL: ANOTHER PLAN — the same social system, another plan, another arc. Not the conversation again.
    k.practice({ kind: 'quickReply', label: [`🎟️ תוכנית אחרת${BOARD_SEP}${anotherPlan[0]}${BOARD_SEP}🥱 אתה עייף. 🎯 יום אחר, תוכנית אחרת — עקוב ותענה.`, `🎟️ ANOTHER PLAN${BOARD_SEP}${anotherPlan[1]}${BOARD_SEP}🥱 You’re tired. 🎯 Another day, another plan — follow it and answer.`], rounds: [
      // (an open "are you coming?" / "come on" / "a good price" is fairly answered by more than one tool: those are never wrong options there)
      // (and no canonical fact comes back, not even as a wrong option: the wrong reason is the museum's own, said before "why?")
      { npc: F_MUSEUM, options: [say(NOT_SURE, true), twenty(false)] },
      { npc: F_TEN, options: [say(EXPENSIVE, true), twenty(false)] },
      { npc: F_GOOD, options: [say(DONT_THINK, true), twenty(false)] },
      { prompt: 'reply.opin.why', options: [twenty(true), say(DONT_THINK, false), say(LETS, false)] },
      { npc: F_BEACH, options: [say(LETS, true), say(EXPENSIVE, false), twenty(false)] },
    ] }),
    k.receipt(PICK_A_TOUR),
    { kind: 'summary' },
  ];
}
