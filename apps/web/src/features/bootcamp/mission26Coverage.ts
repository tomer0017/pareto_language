import type { CoverageConcept } from './mission01Coverage.js';

/**
 * Mission 26 — Pharmacy & Health: the dialogue coverage specification, on the Mission 01 pattern (the counting and the
 * rule live in `mission01Coverage.ts`; this file names the chunks of THIS conversation, in each language's own words).
 *
 * say = the four production lines — "I have a headache." · "I'm allergic to penicillin." · "How often do I take it?" ·
 * "Do you have something for a cold?". Everything else is `hear` (the pharmacist's lines, and "Thank you!").
 * Every word of every line belongs to one of these chunks (a test proves it).
 *
 * Each chunk is accounted for in exactly one way (`M26_CLASS`, enforced by mission26.test.ts):
 *   - TAUGHT HERE — a production line, covered by the standard rule (`coverageOf`);
 *   - COMPREHENSION — a pharmacist's line the learner must understand: covered here (a card + a tap or an answer);
 *   - VERIFIED PRIOR — Missions 01–25 really taught it (`learnedBefore(lang, 26)`) — as a chunk, or word by word;
 *   - CONTEXT ONLY (`M26_CONTEXT_ONLY`) — heard (with its translation) in the supported conversation, deliberately never
 *     taught on a card and never tested before it: it does NOT become prior learning.
 */
export const M26_CONCEPTS: readonly CoverageConcept[] = [
  { id: 'hello', label: 'Hello!', role: 'hear', chunk: { en: 'Hello!', es: '¡Hola!', fr: 'Bonjour !' } },
  { id: 'whats-matter', label: 'What’s the matter?', role: 'hear', chunk: { en: "What's the matter?", es: '¿Qué le pasa?', fr: 'Qu’est-ce qui ne va pas ?' } },
  { id: 'headache', label: 'I have a headache.', role: 'say', chunk: { en: 'I have a headache.', es: 'Me duele la cabeza.', fr: 'J’ai mal à la tête.' } },
  { id: 'any-allergies', label: 'I see. Before I give you anything — any allergies?', role: 'hear', chunk: { en: 'I see. Before I give you anything — any allergies?', es: 'Entiendo. Antes de darle algo — ¿alguna alergia?', fr: 'Je vois. Avant de vous donner quelque chose — des allergies ?' } },
  { id: 'allergic-penicillin', label: 'I’m allergic to penicillin.', role: 'say', chunk: { en: "I'm allergic to penicillin.", es: 'Soy alérgico a la penicilina.', fr: 'Je suis allergique à la pénicilline.' } },
  { id: 'good-to-know', label: 'Good to know.', role: 'hear', chunk: { en: 'Good to know.', es: 'Gracias por decírmelo.', fr: 'Bon à savoir.' } },
  { id: 'may-help', label: 'This may help.', role: 'hear', chunk: { en: 'This may help.', es: 'Esto puede ayudarle.', fr: 'Ceci peut vous aider.' } },
  { id: 'how-often', label: 'How often do I take it?', role: 'say', chunk: { en: 'How often do I take it?', es: '¿Cada cuánto lo tomo?', fr: 'Je le prends tous les combien ?' } },
  { id: 'twice-a-day', label: 'Twice a day', role: 'hear', chunk: { en: 'Twice a day', es: 'Dos veces al día', fr: 'Deux fois par jour' } },
  { id: 'after-meals', label: 'after meals', role: 'hear', chunk: { en: 'after meals', es: 'después de las comidas', fr: 'après les repas' } },
  { id: 'follow-instructions', label: 'Please follow the instructions.', role: 'hear', chunk: { en: 'Please follow the instructions.', es: 'Siga las instrucciones.', fr: 'Suivez bien les instructions.' } },
  { id: 'thank-you', label: 'Thank you!', role: 'hear', chunk: { en: 'Thank you!', es: '¡Gracias!', fr: 'Merci !' } },
  { id: 'anything-else', label: 'Is there anything else you need?', role: 'hear', chunk: { en: 'Is there anything else you need?', es: '¿Necesita algo más?', fr: 'Vous avez besoin d’autre chose ?' } },
  { id: 'something-for-cold', label: 'Do you have something for a cold?', role: 'say', chunk: { en: 'Do you have something for a cold?', es: '¿Tienen algo para el resfriado?', fr: 'Vous avez quelque chose pour un rhume ?' } },
  { id: 'here-you-go', label: 'Here you go.', role: 'hear', chunk: { en: 'Here you go.', es: 'Tenga.', fr: 'Tenez.' } },
  { id: 'feel-better', label: 'Feel better soon!', role: 'hear', chunk: { en: 'Feel better soon!', es: '¡Que se mejore!', fr: 'Bon rétablissement !' } },
];

/**
 * Context only — heard once, in the supported conversation, with its translation; never on a card, never tested before
 * the conversation: the pharmacist's acknowledgement and offer ("Good to know. This may help." — no "may" lesson), the instruction to follow the instructions (no label / leaflet / notice / prospecto), and the goodbye ("Here
 * you go. Feel better soon!"). After the conversation "This may help." is heard once more, as No Help's prompt — its job
 * is what to ASK, never the word "may".
 */
export const M26_CONTEXT_ONLY: readonly string[] = ['good-to-know', 'may-help', 'follow-instructions', 'here-you-go', 'feel-better'];

/** How each chunk is accounted for — the same in English, Spanish and French (`prior` = verified prior: as a chunk, or word by word). */
export type M26Class = 'taught' | 'comprehension' | 'prior' | 'context';
export const M26_CLASS: Readonly<Record<string, M26Class>> = {
  hello: 'prior', 'whats-matter': 'comprehension', headache: 'taught', 'any-allergies': 'comprehension', 'allergic-penicillin': 'taught',
  'good-to-know': 'context', 'may-help': 'context', 'how-often': 'taught', 'twice-a-day': 'comprehension', 'after-meals': 'comprehension',
  'follow-instructions': 'context', 'thank-you': 'prior', 'anything-else': 'prior', 'something-for-cold': 'taught', 'here-you-go': 'context', 'feel-better': 'context',
};
