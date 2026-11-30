import type { LocalizedText } from '@ready/content-schema';
import { COPY } from './companionCopy.js';
import type { CompanionMood } from './companionMood.js';

/**
 * What the companion says INSIDE a mission — always in the app language, so it can never expose
 * target-language material the learner has not met. Two kinds of line, both one short sentence:
 *   - the mission's goal, on its intro card;
 *   - what to do, the first time each kind of game appears in a mission.
 * Pure data + one pure function; the mission content itself is not touched.
 */
const T = (he: string, en: string): LocalizedText => ({ he, en });

/** One line per Core mission, keyed by the stable mission id. */
export const MISSION_INTRO: Record<string, LocalizedText> = {
  'introduce-myself': T('היום נלמד איך להתחיל שיחה.', 'Today we learn how to start a conversation.'),
  'numbers-money': T('בוא נתרגל מחירים ומספרים.', 'Let’s practise prices and numbers.'),
  'coffee-shop': T('היום מזמינים קפה — עם כל השאלות שבדרך.', 'Today we order a coffee — with every question on the way.'),
  'everyday-core': T('חמש מילים קטנות. מאות משפטים.', 'Five small words. Hundreds of sentences.'),
  'directions': T('היום בעיקר מקשיבים: ימינה, שמאלה, ישר.', 'Today is mostly listening: right, left, straight.'),
  'airport-border': T('ביקורת גבולות. זה בסך הכל תסריט.', 'Border control. It is just a script.'),
  'taxi': T('שישים שניות עם נהג. יעד, מחיר, עצירה.', 'Sixty seconds with a driver. Where, how much, stop.'),
  'hotel-check-in': T('מגיעים למלון. הזמנה, מפתח, ארוחת בוקר.', 'Arriving at the hotel. Reservation, key, breakfast.'),
  'shopping': T('רק מסתכלים, מודדים, לוקחים.', 'Just looking, trying on, taking it.'),
  'arrival-day-checkpoint': T('אין חדש היום. רק לראות מה נשאר.', 'Nothing new today. Just seeing what stuck.'),
  'small-talk': T('שיחה קטנה עם זר. לא עסקה — שיחה.', 'A little chat with a stranger. Not a transaction — a chat.'),
  'time-plans': T('היום קובעים תוכניות: מתי, ובאיזו שעה.', 'Today we make plans: when, and what time.'),
  'home-family': T('מבקרים אצל חבר. חיים רגילים.', 'Visiting a friend. Ordinary life.'),
  'restaurant-meal': T('ארוחה שלמה, משולחן ועד חשבון.', 'A whole meal, from table to bill.'),
  'special-requests-allergies': T('אומרים מה אסור לנו — ברור ורגוע.', 'Saying what we can’t eat — clearly and calmly.'),
  'hobbies-free-time': T('מה אתה אוהב לעשות? היום אומרים את זה.', 'What do you like doing? Today we say it.'),
  'supermarket': T('למצוא, לשלם, לבקש שקית.', 'Find it, pay, ask for a bag.'),
  'food-day-checkpoint': T('יום רגיל אחד. הכל כבר אצלך.', 'One ordinary day. You already have it all.'),
  'public-transport': T('כרטיס, רציף, תחנה.', 'Ticket, platform, stop.'),
  'past-events': T('איפה היית? מה עשית? היום מספרים.', 'Where were you? What did you do? Today we tell.'),
  'future-plans': T('לאן ממשיכים? היום מספרים על התוכניות.', 'Where next? Today we talk about plans.'),
  'fixing-problems': T('משהו השתבש. יש לנו מה להגיד.', 'Something went wrong. We know what to say.'),
  'opinions-reactions': T('היום אומרים מה אנחנו חושבים.', 'Today we say what we think.'),
  'city-day-checkpoint': T('עיר, שיחה, ואפס קפיאות.', 'A city, a conversation, and zero freezing.'),
  'lost-stolen-police': T('משהו נעלם. נסביר מה קרה.', 'Something is missing. We explain what happened.'),
  'pharmacy-health': T('מה כואב, ומה צריך.', 'What hurts, and what we need.'),
  'emergency': T('קצר וחשוב: איך מבקשים עזרה.', 'Short and important: how to ask for help.'),
  'no-subtitles': T('אין מילה חדשה. רק מהר יותר.', 'Not one new word. Just faster.'),
  'dress-rehearsal': T('ערב שלם, בטייק אחד.', 'A whole evening, in one take.'),
  'complete-day-abroad': T('זה היום. יום שלם, לבד.', 'This is the day. A whole day, alone.'),
};
export const MISSION_INTRO_FALLBACK = T('בוא נתחיל.', 'Let’s begin.');

/** What to do in each kind of game — never the engine's internal name. */
export const GAME_INTRO: Record<string, LocalizedText> = {
  matchPairs: T('חבר בין השאלה לתשובה.', 'Match each question to its answer.'),
  visualMatch: T('שמע את המחיר ומצא אותו.', 'Hear the price and find it.'),
  customize: T('שמע את ההזמנה — וסמן ✓ או ✕.', 'Hear the order — and set ✓ or ✕.'),
  miniMap: T('תקשיב לכיוון ובחר לאן הולכים.', 'Listen to the direction and choose the way.'),
  sentenceBuilder: T('בנה את המשפט.', 'Build the sentence.'),
  swap: T('משפט אחד, סיומות שונות. בחר את הנכונה.', 'One sentence, different endings. Pick the right one.'),
  quickReply: T('שומעים שאלה — ועונים מהר.', 'Hear the question — answer quickly.'),
};

/** Where a mission's first game of a kind is not what the generic line says (the coffee shop's
 *  first picture board is the order, not a price; the restaurant's is what the waiter wants). */
export const MISSION_GAME_INTRO: Record<string, Record<string, LocalizedText>> = {
  'coffee-shop': { visualMatch: T('שמע — והקש על מה שהזמינו.', 'Listen — and tap what was ordered.') },
  'everyday-core': { visualMatch: T('שמע — והקש על מה שזה אומר.', 'Listen — and tap what it means.') },
  // The restaurant's first picture board is the Waiter Signals: what the waiter wants, never a price.
  'restaurant-meal': { visualMatch: T('שמע את המלצר — והקש על מה שהוא רוצה.', 'Hear the waiter — and tap what he wants.') },
  // The allergy mission's one board is what the waiter said about the nuts — never a price.
  'special-requests-allergies': { visualMatch: T('שמע את המלצר — והקש על מה שהוא באמת אמר.', 'Hear the waiter — and tap what he really said.') },
  // The hobbies mission's first board is Sort Your Hobbies: your own line → where the hobby goes.
  'hobbies-free-time': { visualMatch: T('שמע — והקש לאן התחביב שייך.', 'Listen — and tap where the hobby goes.') },
  // The supermarket's first board is the Shelf Scan: a product word → its picture, never a price.
  'supermarket': { visualMatch: T('שמע — והקש על המוצר.', 'Listen — and tap the product.') },
  // The train ride's first board is the ticket type: what "single" means, never a price.
  'public-transport': { visualMatch: T('שמע — והקש על סוג הכרטיס.', 'Listen — and tap the ticket type.') },
  // Yesterday's first board is the story itself: which part of it does the question ask about — never the answer.
  'past-events': { visualMatch: T('שמע — והקש על איזה חלק בסיפור שואלים.', 'Listen — and tap which part of your story they ask about.') },
  // The next trip's first board is the learner's own plan: which part of it does the question ask about — never the answer.
  'future-plans': { visualMatch: T('שמע — והקש על איזה חלק בתוכנית שואלים.', 'Listen — and tap which part of your plan they ask about.') },
  // The problems' first board is the staff's solution: what did they do — never a production drill.
  'fixing-problems': { visualMatch: T('שמע — והקש מה הם עשו כדי לתקן.', 'Listen — and tap what they did to fix it.') },
  // The decision's first board is the friend's opinion: what do they think — never the learner's answer.
  'opinions-reactions': { visualMatch: T('שמע — והקש מה החבר חושב.', 'Listen — and tap what your friend thinks.') },
  // Mission 25: the two taps are comprehension — lost or stolen? · an official report? — never the learner's answer.
  'lost-stolen-police': { visualMatch: T('שמע — והקש על מה ששואלים אותך.', 'Listen — and tap what they are asking you.') },
  'pharmacy-health': { visualMatch: T('שמע — והקש על מה ששואלים אותך.', 'Listen — and tap what they are asking you.') },
  // Mission 27: the two taps are comprehension — who are they asking about? · what are they telling you to do? — never the learner's answer.
  'emergency': { visualMatch: T('שמע את המוקד — והקש על מה שהוא מתכוון.', 'Hear the dispatcher — and tap what they mean.') },
};

export interface CoachLine {
  line: LocalizedText;
  /** intro = the mission's goal · game = how to play the game that starts now */
  role: 'intro' | 'game';
}

/**
 * The companion's line for a step, or null (most steps have none — it stays out of the way).
 *   - the FIRST intro card of a mission: its goal;
 *   - the FIRST step of each game kind in a mission: one instruction.
 */
export function coachFor(steps: readonly { kind: string }[], index: number, missionId: string | undefined): CoachLine | null {
  const step = steps[index];
  if (!step) return null;
  const firstOfKind = steps.findIndex((s) => s.kind === step.kind) === index;
  if (!firstOfKind) return null;
  if (step.kind === 'talk') return { line: (missionId && MISSION_INTRO[missionId]) || MISSION_INTRO_FALLBACK, role: 'intro' };
  const game = (missionId && MISSION_GAME_INTRO[missionId]?.[step.kind]) || GAME_INTRO[step.kind];
  return game ? { line: game, role: 'game' } : null;
}

/** The mood the buddy brings to each game's instruction: explaining is always its studying pose. */
export const GAME_MOOD: Record<string, CompanionMood> = {
  matchPairs: 'teaching', visualMatch: 'teaching', miniMap: 'teaching', sentenceBuilder: 'teaching', swap: 'teaching', customize: 'teaching', quickReply: 'teaching',
};

export interface Presence { line: LocalizedText; mood: CompanionMood }
export type PresenceTier = 'start' | 'early' | 'base' | 'many' | 'almost' | 'allDone';
/**
 * How far along the learner is, as the buddy's one line reads it — from the share of the plan's
 * situations completed: none · 1–25% · 26–50% · 51–75% · 76–99% · every one of them.
 */
export function presenceTier(done: number, total: number): PresenceTier {
  if (total <= 0 || done <= 0) return 'start';
  if (done >= total) return 'allDone';
  const pct = (done / total) * 100;
  if (pct <= 25) return 'early';
  if (pct <= 50) return 'base';
  if (pct <= 75) return 'many';
  return 'almost';
}
/**
 * The buddy above the situations (and, small, on Home): one progress-aware line and a mood. It waves
 * hello while there is a way to go, and is proud of the learner once every situation is done.
 */
export function presenceFor(at: { done: number; total: number }): Presence {
  const tier = presenceTier(at.done, at.total);
  if (tier === 'allDone') return { line: COPY.presence.allDone(at.total), mood: 'proud' };
  return { line: COPY.presence[tier], mood: 'greeting' };
}
