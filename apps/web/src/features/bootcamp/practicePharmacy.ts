import type { Copy, L3, L4, MissionLang } from './author.js';
import { kit } from './practiceV1.js';
import type { BootcampStep, MatchTile } from './types.js';

/**
 * Mission 26 — Pharmacy & Health: ONE SHORT PHARMACY VISIT, defined ONCE for English, French and Spanish. The locked
 * conversation is `core/pharmacy.ts`.
 *
 *   the opening → 🤕 WHAT'S WRONG? (one screen of cards: "What's the matter?" → "I have a headache." → "…any
 *   allergies?" → "I'm allergic to penicillin.") → what's the matter? → ⚠️ what are they asking? (a safety check ≠
 *   what's wrong) → any allergies? → 💊 HOW DO I TAKE IT? (cards: "How often do I take it?" → "Twice a day, after
 *   meals.") → they hand you a medicine → 👀 YOUR INSTRUCTIONS (2× a day · after meals) → 🤧 ONE MORE THING (card: "Do
 *   you have something for a cold?") → anything else? → the card, complete → the conversation (once, supported) → no help (4) → the video →
 *   the final: ANOTHER PHARMACY (4 answers + 1 instruction) → ✅ PHARMACY READY.
 *
 * Rules kept here:
 *   - four production lines, said whole, never explained: I have a headache. · I'm allergic to penicillin. · How often do
 *     I take it? · Do you have something for a cold?;
 *   - "I'm allergic to ___" is VERIFIED PRIOR in every language (Mission 15: "I'm allergic to nuts."): it is not taught
 *     again — its card names only what is new, "penicillin", and points back to the restaurant;
 *   - the pharmacist's instruction is COMPREHENSION, never production: "Twice a day, after meals." has a card and ONE
 *     meaning tap (👀 YOUR INSTRUCTIONS); "Please follow the instructions." is context only (heard in the conversation);
 *   - CONTEXT ONLY, never taught, never tested before the conversation: "Good to know. This may help." (no "may"
 *     lesson — before the conversation the medicine is handed over as a SITUATION, so the answer never depends on
 *     "may"), "Please follow the instructions.", "Here you go. Feel better soon!", "Thank you!" (verified prior);
 *   - SAME FORM ≠ SAME MEANING — EN "take" (take your time · I'll take it ≠ take a medicine), FR "prends" (je le prends =
 *     I'll buy it ≠ je le prends tous les combien), EN "cold" (the weather ≠ the illness), EN "matter" (what's wrong) —
 *     registered in WORD_SENSES; every one of these lines is taught whole on a card;
 *   - the information gap: 💊 PHARMACY CARD starts all "?" and only moves forward — the problem and the allergy once the
 *     learner says them, the dosage once the pharmacist says it, the extra need once the learner asks for it;
 *   - language practice, not medical advice: only the pharmacist's own words ("twice a day", "after meals") — no clock
 *     time, no amount, no duration, no "morning and evening", nothing about safety;
 *   - no grammar, no builder, no Flex, no vocabulary deck; the final is verified prior + this mission's own words.
 *
 * Coverage: `mission26Coverage.ts`, enforced by `mission26.test.ts`.
 * All French and Spanish wording: AI linguistic review completed; native review still recommended.
 */

/**
 * READY artwork: one neutral pharmacy scene; symptoms, allergy, medicine and dosage stay deterministic. No picture may carry a fact before it is said, and the dosage is never artwork — the Pharmacy Card draws it.
 */
type M26Slot = 'pharmacy' | 'headache' | 'allergy' | 'medicine' | 'cold';
export const M26_SLOTS: Record<M26Slot, { emoji: string; image?: string }> = {
  pharmacy: { emoji: '🧑‍⚕️', image: 'images/mission26/pharmacy.jpg' },
  headache: { emoji: '🤕' },
  allergy: { emoji: '⚠️' },
  medicine: { emoji: '💊' },
  cold: { emoji: '🤧' },
};
/** Result picture only — never a choice, never a card. */
export const M26_PROPS: Record<'pharmacy-card', { emoji: string; image?: string }> = {
  'pharmacy-card': { emoji: '📋' },
};
const look26 = (x: { emoji: string; image?: string }): { emoji: string } | { image: string } => (x.image ? { image: x.image } : { emoji: x.emoji });

/* The locked conversation (EN · FR · ES · HE support), line by line — the pharmacist's lines… */
export const N_MATTER: L4 = ["Hello! What's the matter?", 'Bonjour ! Qu’est-ce qui ne va pas ?', '¡Hola! ¿Qué le pasa?', 'שלום! מה קרה?'];
export const N_ALLERGIES: L4 = ['I see. Before I give you anything — any allergies?', 'Je vois. Avant de vous donner quelque chose — des allergies ?', 'Entiendo. Antes de darle algo — ¿alguna alergia?', 'הבנתי. לפני שאתן לך משהו — יש אלרגיות?'];
export const N_MAY_HELP: L4 = ['Good to know. This may help.', 'Bon à savoir. Ceci peut vous aider.', 'Gracias por decírmelo. Esto puede ayudarle.', 'טוב לדעת. זה יכול לעזור.'];
/** The one approved normalisation: the instruction refers to no object (no label / leaflet / notice / prospecto). */
export const N_INSTRUCTIONS: L4 = ['Twice a day, after meals. Please follow the instructions.', 'Deux fois par jour, après les repas. Suivez bien les instructions.', 'Dos veces al día, después de las comidas. Siga las instrucciones.', 'פעמיים ביום, אחרי הארוחות. תפעל לפי ההוראות.'];
export const N_ELSE: L4 = ['Is there anything else you need?', 'Vous avez besoin d’autre chose ?', '¿Necesita algo más?', 'עוד משהו שאתה צריך?'];
export const N_BETTER: L4 = ['Here you go. Feel better soon!', 'Tenez. Bon rétablissement !', 'Tenga. ¡Que se mejore!', 'הנה לך. תרגיש טוב יותר!'];
/* …and the learner's, as said. */
export const Y_HEADACHE: L4 = ['I have a headache.', 'J’ai mal à la tête.', 'Me duele la cabeza.', 'יש לי כאב ראש.'];
export const Y_ALLERGIC: L4 = ["I'm allergic to penicillin.", 'Je suis allergique à la pénicilline.', 'Soy alérgico a la penicilina.', 'אני אלרגי לפניצילין.'];
export const Y_HOW_OFTEN: L4 = ['How often do I take it?', 'Je le prends tous les combien ?', '¿Cada cuánto lo tomo?', 'כל כמה זמן לוקחים?'];
export const Y_COLD: L4 = ['Do you have something for a cold?', 'Vous avez quelque chose pour un rhume ?', '¿Tienen algo para el resfriado?', 'יש לכם משהו לצינון?'];
/** The instruction itself — the part of the pharmacist's line the learner must UNDERSTAND (its card, its tap). */
export const N_DOSE: L4 = ['Twice a day, after meals.', 'Deux fois par jour, après les repas.', 'Dos veces al día, después de las comidas.', 'פעמיים ביום, אחרי הארוחות.'];
const l3 = (x: L4): L3 => [x[0], x[1], x[2]];

/* ── 💊 PHARMACY CARD — every row "?" until it is said; the card only moves forward ─────────────────── */

/** The visit as plain serialisable data — every fact null until it has been said (and by whom it is said). */
export interface PharmacyState {
  problem: 'headache' | null; // the learner says it
  allergy: 'penicillin' | null; // the learner says it
  frequency: 'twice-a-day' | null; // the pharmacist says it
  mealTiming: 'after-meals' | null; // the pharmacist says it
  additionalNeed: 'cold' | null; // the learner asks for it
}
const ROW = {
  problem: { no: ['🤕 הבעיה → ?', '🤕 Problem → ?'], headache: ['🤕 הבעיה → כאב ראש', '🤕 Problem → headache'] },
  allergy: { no: ['⚠️ אלרגיה → ?', '⚠️ Allergy → ?'], penicillin: ['⚠️ אלרגיה → פניצילין', '⚠️ Allergy → penicillin'] },
  additionalNeed: { no: ['🤧 צריך גם → ?', '🤧 Also need → ?'], cold: ['🤧 צריך גם → משהו לצינון', '🤧 Also need → something for a cold'] },
  frequency: { no: ['💊 כל כמה זמן → ?', '💊 How often → ?'], 'twice-a-day': ['💊 כל כמה זמן → 2× ביום', '💊 How often → 2× a day'] },
  mealTiming: { no: ['🍽️ מתי → ?', '🍽️ When → ?'], 'after-meals': ['🍽️ מתי → אחרי הארוחות', '🍽️ When → after meals'] },
} as const satisfies Record<keyof PharmacyState, Record<string, Copy>>;
/** Two columns: what YOU said ‖ what the PHARMACIST told you. */
const HEAD = { you: ['🙋 מה אמרת', '🙋 What you said'], pharmacist: ['🧑‍⚕️ מה הרוקח אמר', '🧑‍⚕️ What the pharmacist said'] } as const satisfies Record<string, Copy>;
const row = <K extends keyof PharmacyState>(s: PharmacyState, k: K, i: 0 | 1): string => (ROW[k] as Record<string, Copy>)[s[k] ?? 'no']![i];

/** The card at a given state, as the two-column board the screen draws — drawn FROM the state, never written apart. */
export const pharmacyCard = (s: PharmacyState): Copy => {
  const side = (i: 0 | 1): string =>
    `${HEAD.you[i]}: ${[row(s, 'problem', i), row(s, 'allergy', i), row(s, 'additionalNeed', i)].join(' / ')} ‖ ${HEAD.pharmacist[i]}: ${[row(s, 'frequency', i), row(s, 'mealTiming', i)].join(' / ')}`;
  return [side(0), side(1)];
};
const P0: PharmacyState = { problem: null, allergy: null, frequency: null, mealTiming: null, additionalNeed: null };
/** The states the visit passes through, in order — a fact appears only once it has been said. */
export const PHARMACY_STAGES = {
  start: P0,
  problem: { ...P0, problem: 'headache' }, // the learner: "I have a headache."
  allergy: { ...P0, problem: 'headache', allergy: 'penicillin' }, // the learner: "I'm allergic to penicillin."
  dosage: { ...P0, problem: 'headache', allergy: 'penicillin', frequency: 'twice-a-day', mealTiming: 'after-meals' }, // the pharmacist: "Twice a day, after meals."
  ready: { problem: 'headache', allergy: 'penicillin', frequency: 'twice-a-day', mealTiming: 'after-meals', additionalNeed: 'cold' }, // the learner: "Do you have something for a cold?"
} as const satisfies Record<string, PharmacyState>;

/** The parts of a board label, joined: the screen draws the board, the rest is text. */
export const BOARD_SEP = ' ¦ ';
export const CARD_TITLE: Copy = ['💊 כרטיס בית מרקחת', '💊 PHARMACY CARD'];
const board = (s: PharmacyState, prompt: Copy): Copy => [`${CARD_TITLE[0]}${BOARD_SEP}${pharmacyCard(s)[0]}${BOARD_SEP}${prompt[0]}`, `${CARD_TITLE[1]}${BOARD_SEP}${pharmacyCard(s)[1]}${BOARD_SEP}${prompt[1]}`];

/** The ending — the visit handled, another pharmacy too. Never a score. */
export const PHARMACY_READY: Copy = [
  `${CARD_TITLE[0]}${BOARD_SEP}${pharmacyCard(PHARMACY_STAGES.ready)[0]}${BOARD_SEP}✅ מוכן לבית מרקחת — אמרת מה קרה ועל האלרגיה, שאלת כל כמה זמן והבנת את ההוראות, וביקשת עוד דבר. וגם בבית מרקחת אחר.`,
  `${CARD_TITLE[1]}${BOARD_SEP}${pharmacyCard(PHARMACY_STAGES.ready)[1]}${BOARD_SEP}✅ PHARMACY READY — you said what’s wrong and your allergy, asked how often and understood the instructions, and asked for one more thing. At another pharmacy too.`,
];

/**
 * ANOTHER PHARMACY — the final: another day, another pharmacist, other words for the same jobs. Every detail is verified
 * prior in every language (`learnedBefore(lang, 26)`) or this mission's own words: "How can I help you?" (Mission 08),
 * "Do you have…" / "allergies" (Missions 04 · 15), "Here you go." (Mission 03), "Anything else?" (Missions 03 · 21) —
 * and the same instruction in another order and another picture. No new symptom, medicine or frequency.
 */
export const ANOTHER_PHARMACY: Copy = ['💊 בית מרקחת אחר — יום אחר, רוקח אחר: עקוב ותענה.', '💊 ANOTHER PHARMACY — another day, another pharmacist: follow it and answer.'];
export const F_HELP: L4 = ['Good morning! How can I help you?', 'Bonjour ! Comment puis-je vous aider ?', '¡Buenos días! ¿En qué puedo ayudarle?', 'בוקר טוב! איך אפשר לעזור?'];
export const F_ALLERGIES: L4 = ['Do you have any allergies?', 'Vous avez des allergies ?', '¿Tiene alguna alergia?', 'יש לך אלרגיות?'];
export const F_HERE: L4 = ['Here you go.', 'Voilà, tenez.', 'Aquí tiene.', 'הנה לך.'];
export const F_DOSE: L4 = ['After meals, twice a day.', 'Après les repas, deux fois par jour.', 'Después de las comidas, dos veces al día.', 'אחרי הארוחות, פעמיים ביום.'];
export const F_ELSE: L4 = ['Anything else?', 'Autre chose ?', '¿Algo más?', 'עוד משהו?'];

/* ── The tiles — semantic (the id is the meaning), captioned in the app language ────────────────── */

/**
 * A dosage mark, isolated left-to-right: in the Hebrew (right-to-left) interface "2×" would read "×2" and "🍽️ → 💊" (after
 * meals) would flip to "💊 → 🍽️". One mark per field, never a line break (a break restarts the direction).
 */
export const ltr = (mark: string): string => `\u2066${mark}\u2069`;
/** "…any allergies?" — what are they asking? A SAFETY CHECK (is anything dangerous for you?) ≠ what is wrong with you. */
export const ALLERGY_TILES: MatchTile[] = [
  { id: 'allergy', emoji: '⚠️', caption: { he: 'אם משהו מסוכן בשבילך — אלרגיות', en: 'If anything is dangerous for you — allergies' } },
  { id: 'problem', emoji: '🤕', caption: { he: 'מה קרה לך — מה הבעיה', en: 'What is wrong with you — the problem' } },
];
/**
 * 👀 YOUR INSTRUCTIONS — deterministic UI, never artwork: how often (2× · 1×) and when (🍽️ → 💊 after meals · 🕐 any
 * time). Every tile the same treatment (a mark, a label and a caption); no wrong tile needs a word the learner was never taught —
 * "twice" is verified prior, "after" too, and the tiles speak the app language.
 */
export const DOSE_TILES: MatchTile[] = [
  { id: 'twice-after-meals', emoji: ltr('2×'), label: ltr('🍽️ → 💊'), caption: { he: 'פעמיים ביום — אחרי האוכל', en: 'Twice a day — after meals' } },
  { id: 'once-after-meals', emoji: ltr('1×'), label: ltr('🍽️ → 💊'), caption: { he: 'פעם ביום — אחרי האוכל', en: 'Once a day — after meals' } },
  { id: 'twice-any-time', emoji: ltr('2×'), label: ltr('🕐'), caption: { he: 'פעמיים ביום — מתי שרוצים', en: 'Twice a day — any time' } },
];
/** The final's instruction: the same meaning, another order and another picture (no new frequency, no new word). */
export const FINAL_DOSE_TILES: MatchTile[] = [
  { id: 'twice-after-meals', emoji: ltr('🍽️→💊'), label: ltr('2×'), caption: { he: 'אחרי האוכל — פעמיים ביום', en: 'After meals — twice a day' } },
  { id: 'twice-any-time', emoji: ltr('🕐'), label: ltr('2×'), caption: { he: 'מתי שרוצים — פעמיים ביום', en: 'Any time — twice a day' } },
  { id: 'once-after-meals', emoji: ltr('🍽️→💊'), label: ltr('1×'), caption: { he: 'אחרי האוכל — פעם ביום', en: 'After meals — once a day' } },
];

/* Learner sentence ids. */
const HEADACHE = 'phrase.pharm.headache';
const ALLERGIC = 'phrase.pharm.allergic-penicillin';
const HOW_OFTEN = 'phrase.pharm.how-often';
const COLD = 'phrase.pharm.something-for';
/** The four production lines — PROBLEM → ALLERGY → HOW OFTEN → ONE MORE THING; the No Help run is exactly these. */
export const TOOLS = [HEADACHE, ALLERGIC, HOW_OFTEN, COLD] as const;
/** What each learner sentence is said as — always the whole locked line. */
export const SAID: Record<string, L4> = { [HEADACHE]: Y_HEADACHE, [ALLERGIC]: Y_ALLERGIC, [HOW_OFTEN]: Y_HOW_OFTEN, [COLD]: Y_COLD };

export function m26Steps(lang: MissionLang): BootcampStep[] {
  const k = kit(lang);
  const card = (key: string, line: L4, meaning: Copy, s: M26Slot) => ({ line: true, key, t: l3(line), meaning, ...look26(M26_SLOTS[s]) });
  const cards = (label: Copy, intro: Copy, words: ReturnType<typeof card>[]): BootcampStep => k.prime({ label, intro, bigPictures: true, words });
  const say = (id: string, ok: boolean) => [id, ok] as const;
  const tap = (label: Copy, tiles: MatchTile[], audio: L4, correct: string): BootcampStep => k.practice({ kind: 'visualMatch', quiet: true, label, tiles, rounds: [{ audio, correct }] });
  const S = PHARMACY_STAGES;
  return [
    // 🤕 WHAT'S WRONG? · ⚠️ SAFETY CHECK — one screen: the question, the problem, the safety check, the allergy.
    cards(['🤕 מה קרה?', '🤕 WHAT’S WRONG?'], board(S.start, ['נכנסת לבית מרקחת. הקש כדי לשמוע.', 'You walk into a pharmacy. Tap to hear.']), [
      card('pharm.line.matter', N_MATTER, ['שלום! מה קרה? (🤕 מה לא בסדר איתך?)', 'Hello! What’s the matter? (🤕 what’s wrong with you?)'], 'pharmacy'),
      card('pharm.line.headache', Y_HEADACHE, ['יש לי כאב ראש. (🤕 הבעיה שלך)', 'I have a headache. (🤕 your problem)'], 'headache'),
      card('pharm.line.allergies-q', N_ALLERGIES, ['הבנתי. לפני שאתן לך משהו — יש אלרגיות? (⚠️ בדיקת בטיחות לפני תרופה)', 'I see. Before I give you anything — any allergies? (⚠️ a safety check before any medicine)'], 'allergy'),
      card('pharm.line.allergic', Y_ALLERGIC, ['אני אלרגי לפניצילין. (💊 פניצילין = תרופה · השאר כמו במסעדה: “אני אלרגי ל…”)', 'I’m allergic to penicillin. (💊 penicillin = a medicine · the rest is the restaurant’s “I’m allergic to …”)'], 'allergy'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.start, ['🧑‍⚕️ הרוקח שואל. מה אתה אומר?', '🧑‍⚕️ The pharmacist asks. What do you say?']), rounds: [
      { prompt: 'reply.pharm.whats-matter', options: [say(HEADACHE, true), say(ALLERGIC, false)] },
    ] }),
    tap(board(S.problem, ['⚠️ מה שואלים אותך? שמע — והקש.', '⚠️ What are they asking you? Listen — and tap.']), ALLERGY_TILES, N_ALLERGIES, 'allergy'),
    k.practice({ kind: 'quickReply', label: board(S.problem, ['⚠️ מה אתה עונה?', '⚠️ What do you answer?']), rounds: [
      { prompt: 'reply.pharm.any-allergies', options: [say(ALLERGIC, true), say(HEADACHE, false)] },
    ] }),
    // 💊 HOW DO I TAKE IT? · 👀 THE INSTRUCTIONS — one screen: the question, then what the pharmacist answers.
    cards(['💊 איך לוקחים?', '💊 HOW DO I TAKE IT?'], board(S.allergy, ['הרוקח נותן לך תרופה. הקש כדי לשמוע.', 'The pharmacist gives you a medicine. Tap to hear.']), [
      card('pharm.line.how-often', Y_HOW_OFTEN, ['כל כמה זמן לוקחים? (💊 כמה פעמים לוקחים את התרופה)', 'How often do I take it? (💊 how many times you take the medicine)'], 'medicine'),
      card('pharm.line.dose', N_DOSE, ['פעמיים ביום, אחרי הארוחות. (💊 2× ביום · 🍽️ → 💊 אחרי האוכל)', 'Twice a day, after meals. (💊 2× a day · 🍽️ → 💊 after you eat)'], 'medicine'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.allergy, ['💊 מה אתה שואל?', '💊 What do you ask?']), rounds: [
      { situation: ['💊 אמרת על האלרגיה. הרוקח נותן לך תרופה. מה אתה שואל?', '💊 You told them about your allergy. The pharmacist hands you a medicine. What do you ask?'], options: [say(HOW_OFTEN, true), say(HEADACHE, false), say(ALLERGIC, false)] },
    ] }),
    tap(board(S.allergy, ['👀 ההוראות שלך — שמע, והקש על מה שהן אומרות.', '👀 YOUR INSTRUCTIONS — listen, and tap what they mean.']), DOSE_TILES, N_DOSE, 'twice-after-meals'),
    // 🤧 ONE MORE THING — one card, then the question.
    cards(['🤧 עוד דבר אחד', '🤧 ONE MORE THING'], board(S.dosage, ['ההוראות על הכרטיס. ועוד דבר — הקש כדי לשמוע.', 'Your instructions are on the card. One more thing — tap to hear.']), [
      card('pharm.line.cold', Y_COLD, ['יש לכם משהו לצינון? (🤧 צינון = המחלה, לא מזג האוויר)', 'Do you have something for a cold? (🤧 a cold = the illness, not the weather)'], 'cold'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.dosage, ['🧑‍⚕️ מה עוד אתה צריך?', '🧑‍⚕️ What else do you need?']), rounds: [
      { prompt: 'reply.pharm.anything-else', options: [say(COLD, true), say(HOW_OFTEN, false), say(HEADACHE, false)] },
    ] }),
    // The one Pharmacy Card transition: the card complete — then the whole visit, once.
    k.receipt(board(S.ready, ['✅ הכרטיס מלא. עכשיו כל הביקור — פעם אחת.', '✅ The card is complete. Now the whole visit — once.'])),
    // THE CONVERSATION — once, supported (translations on).
    k.dialogue('pharmacy'),
    // NO HELP — the four production lines at natural pace: no meaning, no cards, no board.
    k.practice({ kind: 'quickReply', challenge: true, rounds: [
      { prompt: 'reply.pharm.whats-matter', options: [say(HEADACHE, true), say(HOW_OFTEN, false), say(ALLERGIC, false)] },
      { prompt: 'reply.pharm.any-allergies', options: [say(ALLERGIC, true), say(HEADACHE, false), say(HOW_OFTEN, false)] },
      { prompt: 'reply.pharm.may-help', options: [say(HOW_OFTEN, true), say(HEADACHE, false), say(ALLERGIC, false)] },
      { prompt: 'reply.pharm.anything-else', options: [say(COLD, true), say(HEADACHE, false), say(HOW_OFTEN, false)] },
    ] }),
    // THE PAYOFF — the scene (the video, where one exists and is released)…
    { kind: 'video', mode: 'again' },
    // …then THE FINAL: ANOTHER PHARMACY — the same jobs, other words; the instruction in another order and picture.
    k.practice({ kind: 'quickReply', label: ANOTHER_PHARMACY, rounds: [
      // ("Do you have something for a cold?" would ALSO answer "How can I help you?" — so it is never a wrong option there;
      //  and when a medicine is handed over, only the already-said problem is a wrong option)
      { npc: F_HELP, options: [say(HEADACHE, true), say(HOW_OFTEN, false), say(ALLERGIC, false)] },
      { npc: F_ALLERGIES, options: [say(ALLERGIC, true), say(HEADACHE, false), say(HOW_OFTEN, false)] },
      { npc: F_HERE, options: [say(HOW_OFTEN, true), say(HEADACHE, false)] },
    ] }),
    tap(['👀 ההוראות — בדרך אחרת. שמע, והקש על מה שהן אומרות.', '👀 The instructions — another way. Listen, and tap what they mean.'], FINAL_DOSE_TILES, F_DOSE, 'twice-after-meals'),
    k.practice({ kind: 'quickReply', label: ANOTHER_PHARMACY, rounds: [
      { npc: F_ELSE, options: [say(COLD, true), say(HEADACHE, false), say(HOW_OFTEN, false)] },
    ] }),
    k.receipt(PHARMACY_READY),
    { kind: 'summary' },
  ];
}
