import type { Copy, L3, L4, MissionLang } from './author.js';
import { kit } from './practiceV1.js';
import type { BootcampStep, MatchTile } from './types.js';

/**
 * Mission 27 — Emergency: ONE SHORT SOS CALL, defined ONCE for English, French and Spanish. The locked conversation is
 * `core/emergency.ts`.
 *
 *   the opening → 🆘 ASK FOR HELP (one screen of cards: "Emergency services — what's wrong?" → "I need help." → "Are you
 *   hurt?" → "No, but someone is hurt.") → what's wrong? → 🙋 who are they asking about? (you ≠ someone else) → are you
 *   hurt? → 🚑 GET AN AMBULANCE (cards: "Do you need an ambulance or the police?" → "Please call an ambulance.") → which
 *   service? → 📍 GIVE YOUR LOCATION (card: "I'm at the train station.") → where are you? → ⏳ WHAT TO DO NOW (cards:
 *   "Good. Stay there, and stay with the person." → "Okay, I'll stay here.") → ⏳ what does the dispatcher tell you? →
 *   the board, complete → the call (once, supported) → no help (4) → the video → the final: ANOTHER EMERGENCY (4 answers
 *   + 1 instruction) → ✅ CALL COMPLETE.
 *
 * Rules kept here:
 *   - four production lines, said whole, never explained: I need help. · (No, but) someone is hurt. · Please call an
 *     ambulance. · I'm at the train station. "Okay, I'll stay here." is SECONDARY — one card, said once in the call;
 *     never drilled, never in No Help;
 *   - the dispatcher's questions and instruction are COMPREHENSION: "Are you hurt?" (one meaning tap: you ≠ someone
 *     else), "Do you need an ambulance or the police?" (a real choice), "Where are you?" (verified prior), "Stay there,
 *     and stay with the person." (one meaning tap);
 *   - CONTEXT ONLY, never on a card, never tested: "Okay, stay calm.", "An ambulance is on the way.", "Help is on the
 *     way.", "You're doing everything right.";
 *   - SAME FORM ≠ SAME MEANING — EN "stay" (enjoy your stay · where did you stay ≠ stay there), FR "restez" (vous restez
 *     combien de temps ≠ restez là), FR "reste" (le reste ≠ je reste), FR "appelez" (comment vous appelez-vous ≠ appelez
 *     une ambulance), ES "quédese" (quédese con el cambio ≠ quédese ahí) — registered in WORD_SENSES; every one of these
 *     lines is taught whole on a card;
 *   - the information gap: 🚨 EMERGENCY CALL starts all "?" and only moves forward — help, someone else, the ambulance
 *     and the place once the learner says them, "stay here" once the dispatcher's instruction is understood;
 *   - language practice, not first aid: the dispatcher says "stay there" and "stay with the person" — nothing else; no
 *     medical instruction, no emergency number, no promise;
 *   - no grammar, no builder, no Flex, no vocabulary deck; the final is verified prior + this mission's own words.
 *
 * Coverage: `mission27Coverage.ts`, enforced by `mission27.test.ts`.
 * All French and Spanish wording: AI linguistic review completed; native review still recommended.
 */

/**
 * READY artwork: one neutral phone-call scene and reused station context; other meanings stay deterministic. No picture may carry a fact before it is said: the dispatcher's questions show the call, never the answer.
 */
type M27Slot = 'emergency-call' | 'someone-hurt' | 'ambulance' | 'train-station' | 'stay-with-person';
export const M27_SLOTS: Record<M27Slot, { emoji: string; image?: string }> = {
  'emergency-call': { emoji: '🚨', image: 'images/mission27/emergency-call.jpg' },
  'someone-hurt': { emoji: '🤕' },
  ambulance: { emoji: '🚑' },
  'train-station': { emoji: '🚉', image: 'images/mission19/platform.jpg' },
  'stay-with-person': { emoji: '🧍' },
};
/** Result picture only — never a choice, never a card. */
export const M27_PROPS: Record<'emergency-card', { emoji: string; image?: string }> = {
  'emergency-card': { emoji: '📋' },
};
const look27 = (x: { emoji: string; image?: string }): { emoji: string } | { image: string } => (x.image ? { image: x.image } : { emoji: x.emoji });

/* The locked conversation (EN · FR · ES · HE support), line by line — the dispatcher's lines… */
export const N_SERVICES: L4 = ["Emergency services — what's wrong?", 'Services d’urgence — qu’est-ce qui se passe ?', 'Emergencias — ¿qué ocurre?', 'שירותי חירום — מה קרה?'];
export const N_CALM_HURT: L4 = ['Okay, stay calm. Are you hurt?', 'D’accord, restez calme. Vous êtes blessé ?', 'De acuerdo, mantenga la calma. ¿Está herido?', 'טוב, תישאר רגוע. אתה פצוע?'];
export const N_WHICH: L4 = ['Do you need an ambulance or the police?', 'Vous avez besoin d’une ambulance ou de la police ?', '¿Necesita una ambulancia o a la policía?', 'אתה צריך אמבולנס או משטרה?'];
export const N_ON_WAY_WHERE: L4 = ['An ambulance is on the way. Where are you?', 'Une ambulance arrive. Où êtes-vous ?', 'Una ambulancia va en camino. ¿Dónde está?', 'אמבולנס בדרך. איפה אתה?'];
export const N_STAY: L4 = ['Good. Stay there, and stay with the person.', 'Très bien. Restez là, et restez avec la personne.', 'Muy bien. Quédese ahí, y quédese con la persona.', 'טוב. תישאר שם, ותישאר עם האדם.'];
export const N_END: L4 = ["Help is on the way. You're doing everything right.", 'Les secours arrivent. Vous faites tout ce qu’il faut.', 'La ayuda va en camino. Lo está haciendo todo bien.', 'העזרה בדרך. אתה עושה הכל נכון.'];
/* …the dispatcher's questions as they are asked again (the parts the learner answers)… */
export const N_WHATS_WRONG: L4 = ["What's wrong?", 'Qu’est-ce qui se passe ?', '¿Qué ocurre?', 'מה קרה?'];
export const N_ARE_YOU_HURT: L4 = ['Are you hurt?', 'Vous êtes blessé ?', '¿Está herido?', 'אתה פצוע?'];
export const N_WHERE: L4 = ['Where are you?', 'Où êtes-vous ?', '¿Dónde está?', 'איפה אתה?'];
/* …and the learner's, as said. */
export const Y_HELP: L4 = ['I need help.', 'J’ai besoin d’aide.', 'Necesito ayuda.', 'אני צריך עזרה.'];
/** The reusable tool ("Someone is hurt.") — and the canonical answer to "Are you hurt?" ("No, but someone is hurt."). */
export const Y_HURT: L4 = ['Someone is hurt.', 'Quelqu’un est blessé.', 'Hay alguien herido.', 'מישהו נפצע.'];
export const Y_HURT_SAID: L4 = ['No, but someone is hurt.', 'Non, mais quelqu’un est blessé.', 'No, pero hay alguien herido.', 'לא, אבל מישהו נפצע.'];
export const Y_AMBULANCE: L4 = ['Please call an ambulance.', 'Appelez une ambulance, s’il vous plaît.', 'Llame a una ambulancia, por favor.', 'תזמינו אמבולנס, בבקשה.'];
export const Y_STATION: L4 = ["I'm at the train station.", 'Je suis à la gare.', 'Estoy en la estación de tren.', 'אני בתחנת הרכבת.'];
export const Y_STAY: L4 = ["Okay, I'll stay here.", 'D’accord, je reste ici.', 'De acuerdo, me quedo aquí.', 'בסדר, אני נשאר כאן.'];
/** The other service — a REAL choice: "the police" is verified prior (Mission 25), "call" is on the ambulance card. */
export const Y_POLICE: L4 = ['Call the police!', 'Appelez la police !', '¡Llame a la policía!', 'תקראו למשטרה!'];
const l3 = (x: L4): L3 => [x[0], x[1], x[2]];

/* ── 🚨 EMERGENCY CALL — every row "?" until it is said; the board only moves forward ─────────────── */

/** The call as plain serialisable data — every fact null until it has been said (and by whom it is said). */
export interface EmergencyState {
  need: 'help' | null; // the learner says it
  injuredPerson: 'someone-else' | null; // the learner says it
  service: 'ambulance' | null; // the learner asks for it
  location: 'train-station' | null; // the learner says it
  nextAction: 'stay-here' | null; // the dispatcher says it (and the learner understands it)
}
/** The row labels carry no "?" of their own: a row is unknown exactly while its value is "?". */
const ROW = {
  need: { no: ['🆘 צריך → ?', '🆘 Need → ?'], help: ['🆘 צריך → עזרה', '🆘 Need → HELP'] },
  injuredPerson: { no: ['🤕 מי נפצע → ?', '🤕 Who is hurt → ?'], 'someone-else': ['🤕 מי נפצע → מישהו אחר', '🤕 Who is hurt → SOMEONE ELSE'] },
  service: { no: ['🚑 שירות → ?', '🚑 Service → ?'], ambulance: ['🚑 שירות → אמבולנס', '🚑 Service → AMBULANCE'] },
  location: { no: ['📍 מיקום → ?', '📍 Location → ?'], 'train-station': ['📍 מיקום → תחנת הרכבת', '📍 Location → TRAIN STATION'] },
  nextAction: { no: ['⏳ הלאה → ?', '⏳ Next → ?'], 'stay-here': ['⏳ הלאה → נשארים כאן', '⏳ Next → STAY HERE'] },
} as const satisfies Record<keyof EmergencyState, Record<string, Copy>>;
/** Two columns: what YOU said ‖ what the DISPATCHER told you. */
const HEAD = { you: ['🙋 מה אמרת', '🙋 What you said'], dispatcher: ['🎧 מה המוקד אמר', '🎧 What the dispatcher said'] } as const satisfies Record<string, Copy>;
const row = <K extends keyof EmergencyState>(s: EmergencyState, k: K, i: 0 | 1): string => (ROW[k] as Record<string, Copy>)[s[k] ?? 'no']![i];

/** The board at a given state, as the two-column board the screen draws — drawn FROM the state, never written apart. */
export const emergencyBoard = (s: EmergencyState): Copy => {
  const side = (i: 0 | 1): string =>
    `${HEAD.you[i]}: ${[row(s, 'need', i), row(s, 'injuredPerson', i), row(s, 'service', i), row(s, 'location', i)].join(' / ')} ‖ ${HEAD.dispatcher[i]}: ${row(s, 'nextAction', i)}`;
  return [side(0), side(1)];
};
const E0: EmergencyState = { need: null, injuredPerson: null, service: null, location: null, nextAction: null };
/** The states the call passes through, in order — a fact appears only once it has been said. */
export const EMERGENCY_STAGES = {
  start: E0,
  help: { ...E0, need: 'help' }, // the learner: "I need help."
  hurt: { ...E0, need: 'help', injuredPerson: 'someone-else' }, // the learner: "No, but someone is hurt."
  ambulance: { ...E0, need: 'help', injuredPerson: 'someone-else', service: 'ambulance' }, // the learner: "Please call an ambulance."
  location: { ...E0, need: 'help', injuredPerson: 'someone-else', service: 'ambulance', location: 'train-station' }, // the learner: "I'm at the train station."
  ready: { need: 'help', injuredPerson: 'someone-else', service: 'ambulance', location: 'train-station', nextAction: 'stay-here' }, // the dispatcher: "Stay there…" — understood
} as const satisfies Record<string, EmergencyState>;

/** The parts of a board label, joined: the screen draws the board, the rest is text. */
export const BOARD_SEP = ' ¦ ';
export const BOARD_TITLE: Copy = ['🚨 שיחת חירום', '🚨 EMERGENCY CALL'];
const board = (s: EmergencyState, prompt: Copy): Copy => [`${BOARD_TITLE[0]}${BOARD_SEP}${emergencyBoard(s)[0]}${BOARD_SEP}${prompt[0]}`, `${BOARD_TITLE[1]}${BOARD_SEP}${emergencyBoard(s)[1]}${BOARD_SEP}${prompt[1]}`];

/** The ending — the call handled, another emergency too. Never a score, never a promise. */
export const CALL_COMPLETE: Copy = [
  `${BOARD_TITLE[0]}${BOARD_SEP}${emergencyBoard(EMERGENCY_STAGES.ready)[0]}${BOARD_SEP}✅ השיחה הושלמה — ביקשת עזרה, אמרת שמישהו נפצע, ביקשת אמבולנס, אמרת איפה אתה, והבנת שנשארים במקום. וגם בחירום אחר.`,
  `${BOARD_TITLE[1]}${BOARD_SEP}${emergencyBoard(EMERGENCY_STAGES.ready)[1]}${BOARD_SEP}✅ CALL COMPLETE — you asked for help, said someone is hurt, asked for an ambulance, said where you are, and understood that you stay. In another emergency too.`,
];

/**
 * ANOTHER EMERGENCY — the final: another place, another dispatcher, other words for the same jobs. Every detail is
 * verified prior in every language (`learnedBefore(lang, 27)`) or this mission's own words: "How can I help you?"
 * (Mission 08), "Okay." / "And", "the police" (Mission 25), "the beach" (Mission 12) — the services in the other order,
 * and the instruction in other words and another picture. No new emergency word, no injury, no first aid.
 */
export const ANOTHER_EMERGENCY: Copy = ['🚨 חירום אחר — מקום אחר, מוקד אחר: עקוב ותענה.', '🚨 ANOTHER EMERGENCY — another place, another dispatcher: follow it and answer.'];
export const F_HELP: L4 = ['Emergency services — how can I help you?', 'Services d’urgence — comment puis-je vous aider ?', 'Emergencias — ¿en qué puedo ayudarle?', 'שירותי חירום — איך אפשר לעזור?'];
export const F_WRONG: L4 = ["Okay. What's wrong?", 'D’accord. Qu’est-ce qui se passe ?', 'De acuerdo. ¿Qué ocurre?', 'בסדר. מה קרה?'];
export const F_WHICH: L4 = ['Do you need the police or an ambulance?', 'Vous avez besoin de la police ou d’une ambulance ?', '¿Necesita a la policía o una ambulancia?', 'אתה צריך משטרה או אמבולנס?'];
export const F_WHERE: L4 = ['And where are you?', 'Et où êtes-vous ?', '¿Y dónde está?', 'ואיפה אתה?'];
/** The final's place — verified prior in every language (EN beach · ES playa · FR la plage); "hotel" is not (FR "l'hôtel"). */
export const F_BEACH: L4 = ["I'm at the beach.", 'Je suis à la plage.', 'Estoy en la playa.', 'אני בחוף הים.'];
export const F_STAY: L4 = ['Please stay there with the person.', 'Restez là avec la personne, s’il vous plaît.', 'Por favor, quédese ahí con la persona.', 'בבקשה תישאר שם עם האדם.'];

/* ── The tiles — semantic (the id is the meaning), captioned in the app language ────────────────── */

/** "Are you hurt?" — who are they asking about? YOU ≠ someone else. One emoji and one caption each. */
export const HURT_TILES: MatchTile[] = [
  { id: 'you', emoji: '🙋', caption: { he: 'עליך — האם אתה פצוע', en: 'About YOU — are you hurt' } },
  { id: 'someone-else', emoji: '👤', caption: { he: 'על מישהו אחר — האם הוא פצוע', en: 'About SOMEONE ELSE — are they hurt' } },
];
/**
 * ⏳ WHAT TO DO NOW — deterministic UI, never artwork: stay where you are, with the person ≠ leave ≠ hang up and call
 * later. Every tile the same treatment (one emoji and one caption); no tile needs a word the learner was never taught —
 * the tiles speak the app language. No tile is first aid.
 */
export const STAY_TILES: MatchTile[] = [
  { id: 'stay-with', emoji: '📍', caption: { he: 'להישאר במקום — עם האדם', en: 'Stay where you are — with the person' } },
  { id: 'leave', emoji: '🚶', caption: { he: 'ללכת — למקום אחר', en: 'Leave — go somewhere else' } },
  { id: 'call-later', emoji: '📞', caption: { he: 'לנתק — ולהתקשר שוב אחר כך', en: 'Hang up — and call again later' } },
];
/** The final's instruction: the same meaning, other words, another order and another picture. */
export const FINAL_STAY_TILES: MatchTile[] = [
  { id: 'call-later', emoji: '☎️', caption: { he: 'להתקשר שוב אחר כך — לנתק עכשיו', en: 'Call again later — hang up now' } },
  { id: 'stay-with', emoji: '👥', caption: { he: 'עם האדם — להישאר במקום', en: 'With the person — stay where you are' } },
  { id: 'leave', emoji: '🏃', caption: { he: 'למקום אחר — ללכת', en: 'Somewhere else — leave' } },
];

/* Sentence ids. */
const HELP = 'phrase.emerg.need-help';
const HURT = 'phrase.emerg.someone-hurt';
const AMBULANCE = 'phrase.emerg.call-ambulance';
const STATION = 'phrase.emerg.im-at-station';
const STAY = 'phrase.emerg.stay-here';
const POLICE = 'phrase.emerg.call-police';
/** Verified prior (Mission 06: "I'm here on holiday.") — the one wrong answer before any other line is taught. */
const HOLIDAY = 'phrase.border.on-holiday';
/** The four production lines — HELP → WHO IS HURT → AMBULANCE → LOCATION; the No Help run is exactly these. */
export const TOOLS = [HELP, HURT, AMBULANCE, STATION] as const;
/** The secondary line: one card, said once in the call — never a retrieval target. */
export const SECONDARY = STAY;
/** The wrong answers that are not tools: the other service, and a verified-prior line that answers nothing here. */
export const OTHER_WRONG = [POLICE, HOLIDAY, STAY] as const;
/** What each learner sentence is said as. "Someone is hurt." is said whole as the canonical answer to "Are you hurt?". */
export const SAID: Record<string, L4> = { [HELP]: Y_HELP, [HURT]: Y_HURT_SAID, [AMBULANCE]: Y_AMBULANCE, [STATION]: Y_STATION };

export function m27Steps(lang: MissionLang): BootcampStep[] {
  const k = kit(lang);
  const card = (key: string, line: L4, meaning: Copy, s: M27Slot) => ({ line: true, key, t: l3(line), meaning, ...look27(M27_SLOTS[s]) });
  const cards = (label: Copy, intro: Copy, words: ReturnType<typeof card>[]): BootcampStep => k.prime({ label, intro, bigPictures: true, words });
  type Option = readonly [string, boolean] | readonly [string, boolean, L3];
  const say = (id: string, ok: boolean, as?: L4): Option => (as ? [id, ok, l3(as)] : [id, ok]);
  const hurt = (ok: boolean): Option => say(HURT, ok, Y_HURT_SAID);
  const beach = (ok: boolean): Option => say(STATION, ok, F_BEACH);
  const tap = (label: Copy, tiles: MatchTile[], audio: L4, correct: string): BootcampStep => k.practice({ kind: 'visualMatch', quiet: true, label, tiles, rounds: [{ audio, correct }] });
  const S = EMERGENCY_STAGES;
  return [
    // 🆘 ASK FOR HELP · 🤕 WHO IS HURT? — one screen: the call, your first words, their question, your answer.
    cards(['🆘 לבקש עזרה', '🆘 ASK FOR HELP'], board(S.start, ['אתה מתקשר למוקד החירום. הקש כדי לשמוע.', 'You call emergency services. Tap to hear.']), [
      card('emerg.line.services', N_SERVICES, ['שירותי חירום — מה קרה? (🚨 המוקד עונה)', 'Emergency services — what’s wrong? (🚨 the dispatcher answers)'], 'emergency-call'),
      card('emerg.line.need-help', Y_HELP, ['אני צריך עזרה. (🆘 הדבר הראשון שאומרים)', 'I need help. (🆘 the first thing you say)'], 'emergency-call'),
      card('emerg.line.are-you-hurt', N_ARE_YOU_HURT, ['אתה פצוע? (🙋 שואלים עליך)', 'Are you hurt? (🙋 they ask about YOU)'], 'emergency-call'),
      card('emerg.line.someone-hurt', Y_HURT_SAID, ['לא, אבל מישהו נפצע. (👤 לא אני — מישהו אחר)', 'No, but someone is hurt. (👤 not me — someone else)'], 'someone-hurt'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.start, ['🚨 המוקד עונה. מה אתה אומר?', '🚨 The dispatcher answers. What do you say?']), rounds: [
      // ("No, but someone is hurt." would ALSO answer "what's wrong?" — so it is never a wrong option here)
      { prompt: 'reply.emerg.services', options: [say(HELP, true), say(HOLIDAY, false)] },
    ] }),
    tap(board(S.help, ['🙋 על מי שואלים? שמע — והקש.', '🙋 Who are they asking about? Listen — and tap.']), HURT_TILES, N_ARE_YOU_HURT, 'you'),
    k.practice({ kind: 'quickReply', label: board(S.help, ['🤕 מה אתה עונה?', '🤕 What do you answer?']), rounds: [
      { prompt: 'reply.emerg.are-you-hurt', options: [hurt(true), say(HELP, false)] },
    ] }),
    // 🚑 GET AN AMBULANCE — one screen: their question (a real choice), then your request.
    cards(['🚑 אמבולנס', '🚑 GET AN AMBULANCE'], board(S.hurt, ['המוקד שואל איזה שירות. הקש כדי לשמוע.', 'The dispatcher asks which service. Tap to hear.']), [
      card('emerg.line.which-service', N_WHICH, ['אתה צריך אמבולנס או משטרה? (🚑 או 🚓 — אתה בוחר)', 'Do you need an ambulance or the police? (🚑 or 🚓 — you choose)'], 'emergency-call'),
      card('emerg.line.call-ambulance', Y_AMBULANCE, ['תזמינו אמבולנס, בבקשה. (🚑 מישהו נפצע → אמבולנס)', 'Please call an ambulance. (🚑 someone is hurt → an ambulance)'], 'ambulance'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.hurt, ['🚑 מה אתה מבקש?', '🚑 What do you ask for?']), rounds: [
      { prompt: 'reply.emerg.ambulance-or-police', options: [say(AMBULANCE, true), say(POLICE, false)] },
    ] }),
    // 📍 GIVE YOUR LOCATION — one card ("Where are you?" is verified prior in every language: never taught again).
    cards(['📍 איפה אתה', '📍 GIVE YOUR LOCATION'], board(S.ambulance, ['עכשיו — המקום שלך. הקש כדי לשמוע.', 'Now — where you are. Tap to hear.']), [
      card('emerg.line.station', Y_STATION, ['אני בתחנת הרכבת. (📍 המקום שלך — המידע הכי חשוב)', 'I’m at the train station. (📍 where you are — the most important information)'], 'train-station'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.ambulance, ['📍 מה אתה עונה?', '📍 What do you answer?']), rounds: [
      { prompt: 'reply.emerg.where-you', options: [say(STATION, true), say(HELP, false), say(AMBULANCE, false)] },
    ] }),
    // ⏳ WHAT TO DO NOW — one screen: the dispatcher's instruction, and your short "okay" (the secondary line).
    cards(['⏳ מה עושים עכשיו', '⏳ WHAT TO DO NOW'], board(S.location, ['המוקד אומר לך מה לעשות. הקש כדי לשמוע.', 'The dispatcher tells you what to do. Tap to hear.']), [
      card('emerg.line.stay-there', N_STAY, ['טוב. תישאר שם, ותישאר עם האדם. (📍 לא זזים · 👤 נשארים איתו)', 'Good. Stay there, and stay with the person. (📍 don’t leave · 👤 stay with them)'], 'stay-with-person'),
      card('emerg.line.stay-here', Y_STAY, ['בסדר, אני נשאר כאן. (✅ אתה מאשר)', 'Okay, I’ll stay here. (✅ you confirm)'], 'stay-with-person'),
    ]),
    tap(board(S.location, ['⏳ מה המוקד אומר לך לעשות? שמע — והקש.', '⏳ What does the dispatcher tell you to do? Listen — and tap.']), STAY_TILES, N_STAY, 'stay-with'),
    // The one board transition: the call complete — then the whole call, once.
    k.receipt(board(S.ready, ['✅ הלוח מלא. עכשיו כל השיחה — פעם אחת.', '✅ The board is complete. Now the whole call — once.'])),
    // THE CALL — once, supported (translations on).
    k.dialogue('emergency'),
    // NO HELP — the four production lines at natural pace: no meaning, no cards, no board.
    k.practice({ kind: 'quickReply', challenge: true, rounds: [
      { prompt: 'reply.emerg.whats-wrong', options: [say(HELP, true), say(STATION, false), say(HOLIDAY, false)] },
      { prompt: 'reply.emerg.are-you-hurt', options: [hurt(true), say(HELP, false), say(STATION, false)] },
      { prompt: 'reply.emerg.ambulance-or-police', options: [say(AMBULANCE, true), say(POLICE, false), say(STATION, false)] },
      { prompt: 'reply.emerg.where-you', options: [say(STATION, true), say(HELP, false), say(AMBULANCE, false)] },
    ] }),
    // THE PAYOFF — the scene (the video, where one exists and is released)…
    { kind: 'video', mode: 'again' },
    // …then THE FINAL: ANOTHER EMERGENCY — the same jobs, other words, another place; the instruction in other words.
    k.practice({ kind: 'quickReply', label: ANOTHER_EMERGENCY, rounds: [
      // ("Someone is hurt." and "Please call an ambulance." would ALSO answer "How can I help you?", and "I need help."
      //  would ALSO answer "What's wrong?" — so none of them is ever a wrong option there)
      { npc: F_HELP, options: [say(HELP, true), beach(false), say(STAY, false)] },
      { npc: F_WRONG, options: [say(HURT, true), beach(false), say(STAY, false)] },
      { npc: F_WHICH, options: [say(AMBULANCE, true), say(POLICE, false), beach(false)] },
      { npc: F_WHERE, options: [beach(true), say(HELP, false), say(AMBULANCE, false)] },
    ] }),
    tap(['⏳ ההוראה — במילים אחרות. שמע, והקש על מה שהיא אומרת.', '⏳ The instruction — in other words. Listen, and tap what it means.'], FINAL_STAY_TILES, F_STAY, 'stay-with'),
    k.receipt(CALL_COMPLETE),
    { kind: 'summary' },
  ];
}
