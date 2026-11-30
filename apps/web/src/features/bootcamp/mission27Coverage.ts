import type { CoverageConcept } from './mission01Coverage.js';

/**
 * Mission 27 — Emergency: the dialogue coverage specification, on the Mission 01 pattern (the counting and the rule live
 * in `mission01Coverage.ts`; this file names the chunks of THIS conversation, in each language's own words).
 *
 * say = the four production lines — "I need help." · "No, but someone is hurt." (the reusable tool: "Someone is hurt.") ·
 * "Please call an ambulance." · "I'm at the train station." — and the secondary "Okay, I'll stay here.". Everything else
 * is `hear` (the dispatcher's lines). Every word of every line belongs to one of these chunks (a test proves it).
 *
 * Each chunk is accounted for in exactly one way (`M27_CLASS`, enforced by mission27.test.ts):
 *   - TAUGHT HERE — a production line, covered by the standard rule (`coverageOf`); the secondary line is supported
 *     instead (`M27_SECONDARY`: one card before the call, said once in it — never drilled, never in No Help);
 *   - COMPREHENSION — a dispatcher's line the learner must understand: covered here (a card + a tap or an answer);
 *   - VERIFIED PRIOR — Missions 01–26 really taught it (`learnedBefore(lang, 27)`) — as a chunk, or word by word;
 *   - CONTEXT ONLY (`M27_CONTEXT_ONLY`) — heard (with its translation) in the supported call, deliberately never taught
 *     on a card and never tested: it does NOT become prior learning.
 */
export const M27_CONCEPTS: readonly CoverageConcept[] = [
  { id: 'services-whats-wrong', label: 'Emergency services — what’s wrong?', role: 'hear', chunk: { en: "Emergency services — what's wrong?", es: 'Emergencias — ¿qué ocurre?', fr: 'Services d’urgence — qu’est-ce qui se passe ?' } },
  { id: 'need-help', label: 'I need help.', role: 'say', chunk: { en: 'I need help.', es: 'Necesito ayuda.', fr: 'J’ai besoin d’aide.' } },
  { id: 'stay-calm', label: 'Okay, stay calm.', role: 'hear', chunk: { en: 'Okay, stay calm.', es: 'De acuerdo, mantenga la calma.', fr: 'D’accord, restez calme.' } },
  { id: 'are-you-hurt', label: 'Are you hurt?', role: 'hear', chunk: { en: 'Are you hurt?', es: '¿Está herido?', fr: 'Vous êtes blessé ?' } },
  { id: 'someone-hurt', label: 'No, but someone is hurt.', role: 'say', chunk: { en: 'No, but someone is hurt.', es: 'No, pero hay alguien herido.', fr: 'Non, mais quelqu’un est blessé.' } },
  { id: 'ambulance-or-police', label: 'Do you need an ambulance or the police?', role: 'hear', chunk: { en: 'Do you need an ambulance or the police?', es: '¿Necesita una ambulancia o a la policía?', fr: 'Vous avez besoin d’une ambulance ou de la police ?' } },
  { id: 'call-ambulance', label: 'Please call an ambulance.', role: 'say', chunk: { en: 'Please call an ambulance.', es: 'Llame a una ambulancia, por favor.', fr: 'Appelez une ambulance, s’il vous plaît.' } },
  { id: 'on-the-way', label: 'An ambulance is on the way.', role: 'hear', chunk: { en: 'An ambulance is on the way.', es: 'Una ambulancia va en camino.', fr: 'Une ambulance arrive.' } },
  { id: 'where-are-you', label: 'Where are you?', role: 'hear', chunk: { en: 'Where are you?', es: '¿Dónde está?', fr: 'Où êtes-vous ?' } },
  { id: 'train-station', label: 'I’m at the train station.', role: 'say', chunk: { en: "I'm at the train station.", es: 'Estoy en la estación de tren.', fr: 'Je suis à la gare.' } },
  { id: 'stay-there', label: 'Good. Stay there, and stay with the person.', role: 'hear', chunk: { en: 'Good. Stay there, and stay with the person.', es: 'Muy bien. Quédese ahí, y quédese con la persona.', fr: 'Très bien. Restez là, et restez avec la personne.' } },
  { id: 'stay-here', label: 'Okay, I’ll stay here.', role: 'say', chunk: { en: "Okay, I'll stay here.", es: 'De acuerdo, me quedo aquí.', fr: 'D’accord, je reste ici.' } },
  { id: 'help-on-the-way', label: 'Help is on the way.', role: 'hear', chunk: { en: 'Help is on the way.', es: 'La ayuda va en camino.', fr: 'Les secours arrivent.' } },
  { id: 'everything-right', label: 'You’re doing everything right.', role: 'hear', chunk: { en: "You're doing everything right.", es: 'Lo está haciendo todo bien.', fr: 'Vous faites tout ce qu’il faut.' } },
];

/**
 * Context only — heard once, in the supported call, with its translation; never on a card, never tested: the
 * dispatcher's "Okay, stay calm." (no "stay calm" lesson — the question that matters is "Are you hurt?"), "An ambulance
 * is on the way." (the job of that line is "Where are you?"), and the closing "Help is on the way. You're doing everything
 * right.".
 */
export const M27_CONTEXT_ONLY: readonly string[] = ['stay-calm', 'on-the-way', 'help-on-the-way', 'everything-right'];

/** The secondary learner line: supported, not drilled — one card before the call, said once in it. */
export const M27_SECONDARY: readonly string[] = ['stay-here'];

/** How each chunk is accounted for — the same in English, Spanish and French (`prior` = verified prior: as a chunk, or word by word). */
export type M27Class = 'taught' | 'comprehension' | 'prior' | 'context';
export const M27_CLASS: Readonly<Record<string, M27Class>> = {
  'services-whats-wrong': 'comprehension', 'need-help': 'taught', 'stay-calm': 'context', 'are-you-hurt': 'comprehension', 'someone-hurt': 'taught',
  'ambulance-or-police': 'comprehension', 'call-ambulance': 'taught', 'on-the-way': 'context', 'where-are-you': 'prior', 'train-station': 'taught',
  'stay-there': 'comprehension', 'stay-here': 'taught', 'help-on-the-way': 'context', 'everything-right': 'context',
};
