import type { Copy, L3, L4, MissionLang } from './author.js';
import { kit } from './practiceV1.js';
import type { BootcampStep, MatchTile } from './types.js';

/**
 * Mission 25 — Lost / Stolen / Police: ONE SHORT SURVIVAL STORY, defined ONCE for English, French and Spanish. The
 * learner's phone is gone; they say it is missing, say they think it was stolen, find the police, tell the police,
 * say where and when, and open a report. The two locked conversations are `core/lostStolen.ts`.
 *
 *   the opening → 📱 PHONE GONE / 🔎 LOST OR STOLEN? (one screen of cards: "I can't find my phone." → "Did you lose
 *   it?" → "I think it was stolen.") → are you okay? → what are they asking? (🔍 lost ≠ 🏃 stolen) → lost or stolen?
 *   → 👮 FIND POLICE (cards: "go to the police" → "Where is the police station?" → "It's near here, on the left.") →
 *   "You should go to the police." with ONE 💡 Recommendation chip → 📝 FILE THE REPORT (cards: "My phone was stolen."
 *   → "Where did it happen?" → "On the bus this morning." → "Do you want to report it?" → "Yes, I want to report it.")
 *   → how can I help? → where? → what is the officer asking? (📝 a report ≠ 🔍 look again) → report? → the two
 *   conversations (once each, supported) → no help (5) → the video → the final: ANOTHER CASE (5) → ✅ CASE STARTED.
 *
 * Rules kept here:
 *   - five production tools, said whole, never explained: I can't find my phone. · I think it was stolen. · Where is
 *     the police station? · My phone was stolen. · I want to report it. — "I think it was stolen." (what probably
 *     happened) and "My phone was stolen." (the statement to the police) are two tools with two jobs;
 *   - secondary lines, used naturally: "No." · "I don't know." · "Thank you!" (verified prior) · "On the bus this
 *     morning." (bus is new everywhere: one card, one retrieval) · "Yes, I have my passport." (verified prior in every
 *     language: a confidence moment in the conversation — no card, no drill);
 *   - "You should go to the police." — should / debería / devriez is never taught, never tested, never prior: no card
 *     carries it, and the first time the line is heard it wears ONE non-blocking chip, 💡 Recommendation, which names
 *     its function. Its destination is taught on its own card ("go to the police"), so the answer never needs it;
 *   - the information gap: 📁 CASE FILE starts all "?" and only moves forward; a fact appears once it is said — the
 *     police's place once the passer-by says it, the bus and the morning once the learner says them, the report once the
 *     learner agrees, the passport once the learner answers it (in the conversation); artwork counts as information;
 *   - SAME FORM ≠ SAME MEANING: "station" (Mission 05: the train station) does not make "the police station" known —
 *     it is taught whole; EN "report" (to report it) ≠ "the report" (the file) — registered in WORD_SENSES;
 *   - no grammar, no builder, no Flex, no vocabulary deck; the final is verified prior + this mission's own words.
 *
 * Coverage: `mission25Coverage.ts`, enforced by `mission25.test.ts`.
 * All French and Spanish wording: AI linguistic review completed; native review still recommended.
 */

/**
 * READY artwork: one missing-phone scene, reused help-desk and transport context. Other slots stay deterministic.
 * No picture may carry a fact before it is said (the police's place, the bus, the morning, the report, the
 * passport), and no exact data is ever artwork — the case file draws it.
 */
type M25Slot = 'phone-missing' | 'lost-or-stolen' | 'police-station' | 'police-desk' | 'bus-morning' | 'report';
export const M25_SLOTS: Record<M25Slot, { emoji: string; image?: string }> = {
  'phone-missing': { emoji: '📱', image: 'images/mission25/phone-missing.jpg' },
  'lost-or-stolen': { emoji: '🔎' },
  'police-station': { emoji: '🚓', image: 'images/mission22/hotel-problem.jpg' },
  'police-desk': { emoji: '👮', image: 'images/mission22/hotel-problem.jpg' },
  'bus-morning': { emoji: '🚌', image: 'images/mission19/onboard.jpg' },
  report: { emoji: '📝' },
};
/** Result picture only — never a choice, never a card. */
export const M25_PROPS: Record<'case-file', { emoji: string; image?: string }> = {
  'case-file': { emoji: '📁' },
};
const look25 = (x: { emoji: string; image?: string }): { emoji: string } | { image: string } => (x.image ? { image: x.image } : { emoji: x.emoji });

/* The two locked conversations (EN · FR · ES · HE support), line by line — the other people's lines… */
export const N_OKAY: L4 = ['Are you okay?', 'Ça va ?', '¿Está bien?', 'הכל בסדר?'];
export const N_LOSE: L4 = ['Did you lose it?', 'Vous l’avez perdu ?', '¿Lo ha perdido?', 'איבדת אותו?'];
export const N_POLICE: L4 = ['You should go to the police.', 'Vous devriez aller à la police.', 'Debería ir a la policía.', 'כדאי לך ללכת למשטרה.'];
export const N_NEAR: L4 = ["It's near here, on the left.", 'C’est tout près, à gauche.', 'Está cerca de aquí, a la izquierda.', 'זה קרוב, משמאל.'];
export const N_LUCK: L4 = ['Good luck!', 'Bonne chance !', '¡Buena suerte!', 'בהצלחה!'];
export const N_HELP: L4 = ['Hello. How can I help you?', 'Bonjour. Comment puis-je vous aider ?', 'Hola. ¿En qué puedo ayudarle?', 'שלום. איך אפשר לעזור?'];
export const N_HAPPEN: L4 = ['Where did it happen?', 'Ça s’est passé où ?', '¿Dónde ha ocurrido?', 'איפה זה קרה?'];
export const N_REPORT: L4 = ['Do you want to report it?', 'Vous voulez faire une déclaration ?', '¿Quiere denunciarlo?', 'אתה רוצה לדווח על זה?'];
export const N_PASSPORT: L4 = ['Do you have your passport?', 'Vous avez votre passeport ?', '¿Tiene su pasaporte?', 'יש לך את הדרכון?'];
export const N_START: L4 = ["Okay. Let's start the report.", 'D’accord. On commence la déclaration.', 'De acuerdo. Empecemos con la denuncia.', 'בסדר. בוא נתחיל את הדיווח.'];
/* …and the learner's, as said. */
export const Y_CANT_FIND: L4 = ["No. I can't find my phone.", 'Non. Je ne trouve pas mon téléphone.', 'No. No encuentro mi teléfono.', 'לא. אני לא מוצא את הטלפון שלי.'];
export const Y_STOLEN: L4 = ["I don't know. I think it was stolen.", 'Je ne sais pas. Je pense qu’on me l’a volé.', 'No lo sé. Creo que me lo han robado.', 'אני לא יודע. אני חושב שגנבו לי אותו.'];
export const Y_WHERE_POLICE: L4 = ['Where is the police station?', 'Où est le commissariat ?', '¿Dónde está la comisaría?', 'איפה תחנת המשטרה?'];
export const Y_PHONE_STOLEN: L4 = ['My phone was stolen.', 'On m’a volé mon téléphone.', 'Me han robado el teléfono.', 'גנבו לי את הטלפון.'];
export const Y_BUS: L4 = ['On the bus this morning.', 'Dans le bus, ce matin.', 'En el autobús, esta mañana.', 'באוטובוס, הבוקר.'];
export const Y_REPORT: L4 = ['Yes, I want to report it.', 'Oui, je veux faire une déclaration.', 'Sí, quiero denunciarlo.', 'כן, אני רוצה לדווח על זה.'];
export const Y_PASSPORT: L4 = ['Yes, I have my passport.', 'Oui, j’ai mon passeport.', 'Sí, tengo mi pasaporte.', 'כן, יש לי את הדרכון.'];
/** The reusable cores — the canonical lines without their openers ("No." · "I don't know." · "Yes,"). */
export const CANT_FIND_CORE: L4 = ["I can't find my phone.", 'Je ne trouve pas mon téléphone.', 'No encuentro mi teléfono.', 'אני לא מוצא את הטלפון שלי.'];
export const STOLEN_CORE: L4 = ['I think it was stolen.', 'Je pense qu’on me l’a volé.', 'Creo que me lo han robado.', 'אני חושב שגנבו לי אותו.'];
export const REPORT_CORE: L4 = ['I want to report it.', 'Je veux faire une déclaration.', 'Quiero denunciarlo.', 'אני רוצה לדווח על זה.'];
/** The destination of the recommendation — the part of "You should go to the police." the answer depends on. */
export const GO_POLICE: L4 = ['go to the police', 'aller à la police', 'ir a la policía', 'ללכת למשטרה'];
/** The one chip of the mission: the FUNCTION of the line it sits on — never the word, never grammar. */
export const RECOMMENDATION: Copy = ['💡 המלצה', '💡 Recommendation'];
const l3 = (x: L4): L3 => [x[0], x[1], x[2]];

/* ── 📁 CASE FILE — every row "?" until it is said; the case only moves forward ────────────────────────── */

export interface CaseState {
  phone: 'unknown' | 'missing';
  incident: 'unknown' | 'maybe-stolen' | 'stolen';
  police: boolean;
  where: boolean;
  when: boolean;
  report: boolean;
  passport: boolean;
}
const ROW = {
  phone: { unknown: ['📱 טלפון → ?', '📱 Phone → ?'], missing: ['📱 טלפון → חסר', '📱 Phone → missing'] },
  incident: { unknown: ['⚠️ אבד או נגנב → ?', '⚠️ Lost or stolen → ?'], 'maybe-stolen': ['⚠️ אבד או נגנב → אולי נגנב', '⚠️ Lost or stolen → maybe stolen'], stolen: ['⚠️ אבד או נגנב → נגנב', '⚠️ Lost or stolen → stolen'] },
  police: { no: ['👮 משטרה → ?', '👮 Police → ?'], yes: ['👮 משטרה → קרוב · משמאל', '👮 Police → near · on the left'] },
  where: { no: ['📍 איפה → ?', '📍 Where → ?'], yes: ['📍 איפה → באוטובוס', '📍 Where → on the bus'] },
  when: { no: ['🌅 מתי → ?', '🌅 When → ?'], yes: ['🌅 מתי → הבוקר', '🌅 When → this morning'] },
  report: { no: ['📝 דיווח → ?', '📝 Report → ?'], yes: ['📝 דיווח → כן', '📝 Report → yes'] },
  passport: { no: ['🪪 דרכון → ?', '🪪 Passport → ?'], yes: ['🪪 דרכון → כן', '🪪 Passport → yes'] },
} as const satisfies Record<string, Record<string, Copy>>;
const HEAD = { story: ['🔎 מה קרה', '🔎 What happened'], report: ['📋 הדיווח', '📋 The report'] } as const satisfies Record<string, Copy>;

/** The case as plain serialisable data — every fact null until said. */
export const caseState = (s: CaseState) => ({
  phone: s.phone === 'missing' ? ('missing' as const) : null,
  incident: s.incident === 'unknown' ? null : s.incident,
  police: s.police ? { near: true, side: 'left' as const } : null,
  where: s.where ? ('bus' as const) : null,
  when: s.when ? ('this-morning' as const) : null,
  report: s.report ? true : null,
  passport: s.passport ? true : null,
});

/** The case file at a given state, as the two-column board the screen draws: what happened ‖ the report. */
export const caseFile = (s: CaseState): Copy => {
  const side = (i: 0 | 1): string => {
    const story = [ROW.phone[s.phone][i], ROW.incident[s.incident][i], ROW.police[s.police ? 'yes' : 'no'][i]];
    const report = [ROW.where[s.where ? 'yes' : 'no'][i], ROW.when[s.when ? 'yes' : 'no'][i], ROW.report[s.report ? 'yes' : 'no'][i], ROW.passport[s.passport ? 'yes' : 'no'][i]];
    return `${HEAD.story[i]}: ${story.join(' / ')} ‖ ${HEAD.report[i]}: ${report.join(' / ')}`;
  };
  return [side(0), side(1)];
};
const C0: CaseState = { phone: 'unknown', incident: 'unknown', police: false, where: false, when: false, report: false, passport: false };
/** The states the mission passes through, in order — a fact appears only once it has been said. */
export const CASE_STAGES = {
  start: C0,
  missing: { ...C0, phone: 'missing' }, // "I can't find my phone."
  maybe: { ...C0, phone: 'missing', incident: 'maybe-stolen' }, // "I think it was stolen."
  police: { ...C0, phone: 'missing', incident: 'maybe-stolen', police: true }, // "It's near here, on the left." (after you asked)
  stolen: { ...C0, phone: 'missing', incident: 'stolen', police: true }, // "My phone was stolen."
  whereWhen: { ...C0, phone: 'missing', incident: 'stolen', police: true, where: true, when: true }, // "On the bus this morning."
  report: { phone: 'missing', incident: 'stolen', police: true, where: true, when: true, report: true, passport: false }, // "I want to report it."
  done: { phone: 'missing', incident: 'stolen', police: true, where: true, when: true, report: true, passport: true }, // "Yes, I have my passport." (the conversation)
} as const satisfies Record<string, CaseState>;

/** The parts of a board label, joined: the screen draws the board, the rest is text. */
export const BOARD_SEP = ' ¦ ';
const TITLE: Copy = ['📁 תיק', '📁 CASE FILE'];
const board = (s: CaseState, prompt: Copy): Copy => [`${TITLE[0]}${BOARD_SEP}${caseFile(s)[0]}${BOARD_SEP}${prompt[0]}`, `${TITLE[1]}${BOARD_SEP}${caseFile(s)[1]}${BOARD_SEP}${prompt[1]}`];

/** The ending — the case open, another case handled. Never a score. */
export const CASE_STARTED: Copy = [
  `${TITLE[0]}${BOARD_SEP}${caseFile(CASE_STAGES.done)[0]}${BOARD_SEP}✅ התיק נפתח — אמרת מה קרה, מצאת את המשטרה ופתחת דיווח. וגם במקרה אחר.`,
  `${TITLE[1]}${BOARD_SEP}${caseFile(CASE_STAGES.done)[1]}${BOARD_SEP}✅ CASE STARTED — you said what happened, found the police and opened a report. In another case too.`,
];

/**
 * ANOTHER CASE — the final: another day, the same phone, another place and time, other people's words. Every detail is
 * verified prior in every language (`learnedBefore(lang, 25)`): "Is everything okay?" (Mission 14), the beach,
 * yesterday, "there's … near here" — or this mission's own words. Never a canonical fact (no bus, no morning, no left),
 * not even as a wrong option.
 */
export const ANOTHER_CASE: Copy = ['📁 מקרה אחר — 🏖️ אתמול, בחוף. 🎯 יום אחר, מקרה אחר: עקוב ותענה.', '📁 ANOTHER CASE — 🏖️ yesterday, at the beach. 🎯 Another day, another case: follow it and answer.'];
export const F_OKAY: L4 = ['Is everything okay?', 'Tout va bien ?', '¿Va todo bien?', 'הכל בסדר?'];
export const F_LOSE: L4 = ['Did you lose your phone?', 'Vous avez perdu votre téléphone ?', '¿Ha perdido su teléfono?', 'איבדת את הטלפון שלך?'];
export const F_STATION: L4 = ["There's a police station near here.", 'Il y a un commissariat tout près.', 'Hay una comisaría cerca de aquí.', 'יש תחנת משטרה קרוב לכאן.'];
export const F_HAPPEN: L4 = ['And where did it happen?', 'Et ça s’est passé où ?', '¿Y dónde ha ocurrido?', 'ואיפה זה קרה?'];
export const F_REPORT: L4 = ['And do you want to report it?', 'Et vous voulez faire une déclaration ?', '¿Y quiere denunciarlo?', 'ואתה רוצה לדווח על זה?'];
/** The final's where and when — the bus line's job, the other case's own facts. */
export const F_BEACH: L4 = ['At the beach yesterday.', 'À la plage, hier.', 'En la playa, ayer.', 'בחוף, אתמול.'];

/* ── The tiles — semantic (the id is the meaning), captioned in the app language ────────────────── */

/** "Did you lose it?" — what are they asking? LOST (it fell, you forgot it) ≠ STOLEN (someone took it). */
export const LOST_TILES: MatchTile[] = [
  { id: 'lost', emoji: '🔍', caption: { he: 'אם איבדת אותו — נפל או נשכח', en: 'If you lost it — it fell, or you forgot it' } },
  { id: 'stolen', emoji: '🏃', caption: { he: 'אם מישהו לקח אותו', en: 'If someone took it' } },
];
/** "Do you want to report it?" — what is the officer asking? An official report ≠ looking again. */
export const REPORT_TILES: MatchTile[] = [
  { id: 'report', emoji: '📝', caption: { he: 'אם אתה רוצה להגיש דיווח רשמי', en: 'If you want to make an official report' } },
  { id: 'search', emoji: '🔍', caption: { he: 'אם אתה רוצה לחפש שוב את הטלפון', en: 'If you want to look for your phone again' } },
];

/* Learner sentence ids. */
const CANT_FIND = 'phrase.lost.cant-find';
const WAS_STOLEN = 'phrase.lost.was-stolen';
const WHERE_POLICE = 'phrase.lost.where-police';
const PHONE_STOLEN = 'phrase.lost.phone-stolen';
const WANT_REPORT = 'phrase.lost.want-report';
const ON_THE_BUS = 'phrase.lost.on-the-bus';
const HAVE_PASSPORT = 'phrase.lost.have-passport';
/** What each learner sentence is said as in the conversation — the whole locked line. */
export const SAID: Record<string, L4> = {
  [CANT_FIND]: Y_CANT_FIND, [WAS_STOLEN]: Y_STOLEN, [WHERE_POLICE]: Y_WHERE_POLICE, [PHONE_STOLEN]: Y_PHONE_STOLEN, [ON_THE_BUS]: Y_BUS, [WANT_REPORT]: Y_REPORT, [HAVE_PASSPORT]: Y_PASSPORT,
};
/** What each tool is RETRIEVED as, outside the conversation — the reusable core. */
export const TOOL_SAID: Record<string, L4> = { [CANT_FIND]: CANT_FIND_CORE, [WAS_STOLEN]: STOLEN_CORE, [WHERE_POLICE]: Y_WHERE_POLICE, [PHONE_STOLEN]: Y_PHONE_STOLEN, [WANT_REPORT]: REPORT_CORE, [ON_THE_BUS]: Y_BUS };
/** The five production tools — MISSING → MAYBE STOLEN → FIND POLICE → STOLEN → REPORT; the No Help run is exactly these. */
export const TOOLS = [CANT_FIND, WAS_STOLEN, WHERE_POLICE, PHONE_STOLEN, WANT_REPORT] as const;

export function m25Steps(lang: MissionLang): BootcampStep[] {
  const k = kit(lang);
  const card = (key: string, line: L4, meaning: Copy, s: M25Slot) => ({ line: true, key, t: l3(line), meaning, ...look25(M25_SLOTS[s]) });
  const cards = (label: Copy, intro: Copy, words: ReturnType<typeof card>[]): BootcampStep => k.prime({ label, intro, bigPictures: true, words });
  // Every option is one of the learner's lines, said as its reusable core — or, in the final, the where-and-when with the other case's facts.
  const say = (id: string, ok: boolean) => [id, ok, l3(TOOL_SAID[id]!)] as const;
  const beach = (ok: boolean) => [ON_THE_BUS, ok, l3(F_BEACH)] as const;
  const tap = (s: CaseState, prompt: Copy, tiles: MatchTile[], audio: L4, correct: string): BootcampStep => k.practice({ kind: 'visualMatch', quiet: true, label: board(s, prompt), tiles, rounds: [{ audio, correct }] });
  const S = CASE_STAGES;
  return [
    // 📱 PHONE GONE · 🔎 LOST OR STOLEN? — one screen: the phone is gone, lost?, I think it was stolen.
    cards(['📱 הטלפון נעלם', '📱 PHONE GONE'], board(S.start, ['הטלפון שלך לא בכיס. מישהו ניגש אליך. הקש כדי לשמוע.', 'Your phone isn’t in your pocket. Someone comes over. Tap to hear.']), [
      card('lost.line.cant-find', Y_CANT_FIND, ['לא. אני לא מוצא את הטלפון שלי. (📱 הטלפון חסר)', 'No. I can’t find my phone. (📱 your phone is missing)'], 'phone-missing'),
      card('lost.line.lose', N_LOSE, ['איבדת אותו? (🔍 אבד = נפל, או ששכחת אותו)', 'Did you lose it? (🔍 lost = it fell, or you forgot it)'], 'lost-or-stolen'),
      card('lost.line.stolen', Y_STOLEN, ['אני לא יודע. אני חושב שגנבו לי אותו. (🏃 נגנב = מישהו לקח אותו)', 'I don’t know. I think it was stolen. (🏃 stolen = someone took it)'], 'lost-or-stolen'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.start, ['🙋 מישהו שם לב שמשהו לא בסדר. מה אתה אומר?', '🙋 Someone sees something is wrong. What do you say?']), rounds: [
      { prompt: 'reply.lost.are-you-okay', options: [say(CANT_FIND, true), say(WAS_STOLEN, false)] },
    ] }),
    tap(S.missing, ['🔎 מה שואלים אותך? שמע — והקש.', '🔎 What are they asking you? Listen — and tap.'], LOST_TILES, N_LOSE, 'lost'),
    k.practice({ kind: 'quickReply', label: board(S.missing, ['🔎 אבד או נגנב? אתה לא בטוח — אבל יש לך מחשבה.', '🔎 Lost or stolen? You’re not sure — but you have an idea.']), rounds: [
      { prompt: 'reply.lost.did-you-lose-it', options: [say(WAS_STOLEN, true), say(CANT_FIND, false)] },
    ] }),
    // 👮 FIND POLICE — one screen: where to go, where it is, the answer. The recommendation itself has no card.
    cards(['👮 למצוא משטרה', '👮 FIND POLICE'], board(S.maybe, ['שולחים אותך למשטרה. הקש כדי לשמוע.', 'Someone sends you to the police. Tap to hear.']), [
      card('lost.line.go-police', GO_POLICE, ['ללכת למשטרה (👮 לאן הולכים)', 'go to the police (👮 where to go)'], 'police-station'),
      card('lost.line.where-police', Y_WHERE_POLICE, ['איפה תחנת המשטרה? (👮 המקום של המשטרה)', 'Where is the police station? (👮 the police’s building)'], 'police-station'),
      card('lost.line.near-left', N_NEAR, ['זה קרוב, משמאל. (📍 קרוב · ⬅️ משמאל)', 'It’s near here, on the left. (📍 near · ⬅️ on the left)'], 'police-station'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.maybe, ['💬 מה אתה שואל?', '💬 What do you ask?']), rounds: [
      { prompt: 'reply.lost.go-to-police', note: RECOMMENDATION, options: [say(WHERE_POLICE, true), say(CANT_FIND, false), say(WAS_STOLEN, false)] },
    ] }),
    // 📝 FILE THE REPORT — one screen: what you tell the police, where, the report.
    cards(['📝 לפתוח דיווח', '📝 FILE THE REPORT'], board(S.police, ['הגעת לתחנת המשטרה. הקש כדי לשמוע.', 'You’re at the police station. Tap to hear.']), [
      card('lost.line.phone-stolen', Y_PHONE_STOLEN, ['גנבו לי את הטלפון. (🚨 מה שאומרים לשוטר)', 'My phone was stolen. (🚨 what you tell the police)'], 'police-desk'),
      card('lost.line.where-happen', N_HAPPEN, ['איפה זה קרה? (📍 שואלים על המקום)', 'Where did it happen? (📍 they ask about the place)'], 'police-desk'),
      card('lost.line.bus', Y_BUS, ['באוטובוס, הבוקר. (🚌 איפה · 🌅 מתי)', 'On the bus this morning. (🚌 where · 🌅 when)'], 'bus-morning'),
      card('lost.line.report-q', N_REPORT, ['אתה רוצה לדווח על זה? (📝 לפתוח דיווח רשמי)', 'Do you want to report it? (📝 open an official report)'], 'report'),
      card('lost.line.want-report', Y_REPORT, ['כן, אני רוצה לדווח על זה. (✅ כן — פותחים דיווח)', 'Yes, I want to report it. (✅ yes — open the report)'], 'report'),
    ]),
    k.practice({ kind: 'quickReply', label: board(S.police, ['👮 השוטר מוכן לעזור. מה קרה?', '👮 The officer is ready to help. What happened?']), rounds: [
      { prompt: 'reply.lost.how-can-i-help', options: [say(PHONE_STOLEN, true), say(WHERE_POLICE, false), say(WAS_STOLEN, false)] },
    ] }),
    k.practice({ kind: 'quickReply', label: board(S.stolen, ['📍 עכשיו הפרטים. מה אתה עונה?', '📍 Now the details. What do you answer?']), rounds: [
      { prompt: 'reply.lost.where-happen', options: [say(ON_THE_BUS, true), say(WHERE_POLICE, false), say(PHONE_STOLEN, false)] },
    ] }),
    tap(S.whereWhen, ['📝 מה השוטר שואל? שמע — והקש.', '📝 What is the officer asking? Listen — and tap.'], REPORT_TILES, N_REPORT, 'report'),
    k.practice({ kind: 'quickReply', label: board(S.whereWhen, ['📝 מה אתה עונה?', '📝 What do you answer?']), rounds: [
      { prompt: 'reply.lost.want-to-report', options: [say(WANT_REPORT, true), say(WHERE_POLICE, false), say(CANT_FIND, false)] },
    ] }),
    k.receipt(board(S.report, ['🪪 נשאר רק הדרכון. עכשיו שתי השיחות.', '🪪 Only the passport is left. Now both conversations.'])),
    // THE CONVERSATIONS — each once, supported (translations on).
    k.dialogue('asking-for-help'),
    k.dialogue('police-station'),
    // NO HELP — the five tools at natural pace: no meaning, no cards, no board, no chip.
    k.practice({ kind: 'quickReply', challenge: true, rounds: [
      { prompt: 'reply.lost.are-you-okay', options: [say(CANT_FIND, true), say(WAS_STOLEN, false), say(WANT_REPORT, false)] },
      { prompt: 'reply.lost.did-you-lose-it', options: [say(WAS_STOLEN, true), say(WHERE_POLICE, false), say(WANT_REPORT, false)] },
      { prompt: 'reply.lost.go-to-police', options: [say(WHERE_POLICE, true), say(CANT_FIND, false), say(WAS_STOLEN, false)] },
      { prompt: 'reply.lost.how-can-i-help', options: [say(PHONE_STOLEN, true), say(WHERE_POLICE, false), say(WAS_STOLEN, false)] },
      { prompt: 'reply.lost.want-to-report', options: [say(WANT_REPORT, true), say(CANT_FIND, false), say(WHERE_POLICE, false)] },
    ] }),
    // THE PAYOFF — the scenes (the video, where one exists)…
    { kind: 'video', mode: 'again' },
    // …then THE FINAL: ANOTHER CASE — the same five jobs, another place and time, other people's words.
    k.practice({ kind: 'quickReply', label: ANOTHER_CASE, rounds: [
      // (an open "is everything okay?" / "did you lose your phone?" is never answered wrong by a line that would ALSO fit:
      //  "My phone was stolen." is never a wrong option there — and no canonical fact comes back, not even as a wrong option)
      { npc: F_OKAY, options: [say(CANT_FIND, true), say(WAS_STOLEN, false), say(WANT_REPORT, false)] },
      { npc: F_LOSE, options: [say(WAS_STOLEN, true), say(WHERE_POLICE, false), say(WANT_REPORT, false)] },
      { npc: F_STATION, options: [say(WHERE_POLICE, true), say(CANT_FIND, false), say(WAS_STOLEN, false)] },
      { npc: F_HAPPEN, options: [beach(true), say(WHERE_POLICE, false), say(WANT_REPORT, false)] },
      { npc: F_REPORT, options: [say(WANT_REPORT, true), say(CANT_FIND, false), say(WHERE_POLICE, false)] },
    ] }),
    k.receipt(CASE_STARTED),
    { kind: 'summary' },
  ];
}
