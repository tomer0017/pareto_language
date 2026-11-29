import type { CoverageConcept } from './mission01Coverage.js';

/**
 * Mission 25 — Lost / Stolen / Police: the dialogue coverage specification, on the Mission 01 pattern (the counting and
 * the rule live in `mission01Coverage.ts`; this file names the chunks of THESE two conversations, in each language's
 * own words).
 *
 * say = the five production tools — "I can't find my phone." · "I think it was stolen." · "Where is the police
 * station?" · "My phone was stolen." · "I want to report it.". Everything else is `hear`:
 *   - the other people's lines (comprehension — are you okay, lost?, the recommendation, near / left, good luck, how
 *     can I help, where did it happen, report?, passport?, let's start);
 *   - the SECONDARY learner lines — "No.", "I don't know.", "Thank you!", "On the bus this morning.", "Yes, I have my
 *     passport." — said in the supported conversations, never production targets of their own, so held to the
 *     comprehension standard.
 * Every word of every line belongs to one of these chunks (a test proves it).
 *
 * A chunk is accounted for in one of four ways (mission25.test.ts):
 *   - VERIFIED PRIOR — Missions 01–24 really taught it (`learnedBefore(lang, 25)`): used, not re-taught;
 *   - COVERED here — the standard rule (`coverageOf`);
 *   - CONTEXT ONLY (`M25_CONTEXT_ONLY`) — met with its meaning, deliberately never tested;
 *   - THE CHIP (`M25_CHIP_ONLY`) — "You should" / "Debería" / "Vous devriez": never taught, never decisive, never
 *     prior; its function rides on one 💡 Recommendation chip the first time the line is heard.
 */
export const M25_CONCEPTS: readonly CoverageConcept[] = [
  // 📱 Scene 1 — asking for help
  { id: 'are-you-okay', label: 'Are you okay?', role: 'hear', chunk: { en: 'Are you okay?', es: '¿Está bien?', fr: 'Ça va ?' } },
  { id: 'no', label: 'No.', role: 'hear', chunk: { en: 'No.', es: 'No.', fr: 'Non.' } },
  { id: 'cant-find', label: 'I can’t find my phone.', role: 'say', chunk: { en: "I can't find my phone.", es: 'No encuentro mi teléfono.', fr: 'Je ne trouve pas mon téléphone.' } },
  { id: 'did-you-lose-it', label: 'Did you lose it?', role: 'hear', chunk: { en: 'Did you lose it?', es: '¿Lo ha perdido?', fr: 'Vous l’avez perdu ?' } },
  { id: 'dont-know', label: 'I don’t know.', role: 'hear', chunk: { en: "I don't know.", es: 'No lo sé.', fr: 'Je ne sais pas.' } },
  { id: 'was-stolen', label: 'I think it was stolen.', role: 'say', chunk: { en: 'I think it was stolen.', es: 'Creo que me lo han robado.', fr: 'Je pense qu’on me l’a volé.' } },
  { id: 'you-should', label: 'You should (the recommendation)', role: 'hear', chunk: { en: 'You should', es: 'Debería', fr: 'Vous devriez' } },
  { id: 'go-to-police', label: 'go to the police', role: 'hear', chunk: { en: 'go to the police', es: 'ir a la policía', fr: 'aller à la police' } },
  { id: 'where-police', label: 'Where is the police station?', role: 'say', chunk: { en: 'Where is the police station?', es: '¿Dónde está la comisaría?', fr: 'Où est le commissariat ?' } },
  { id: 'near-here', label: 'It’s near here', role: 'hear', chunk: { en: "It's near here", es: 'Está cerca de aquí', fr: 'C’est tout près' } },
  { id: 'on-the-left', label: 'on the left', role: 'hear', chunk: { en: 'on the left', es: 'a la izquierda', fr: 'à gauche' } },
  { id: 'thank-you', label: 'Thank you!', role: 'hear', chunk: { en: 'Thank you!', es: '¡Gracias!', fr: 'Merci !' } },
  { id: 'good-luck', label: 'Good luck!', role: 'hear', chunk: { en: 'Good luck!', es: '¡Buena suerte!', fr: 'Bonne chance !' } },
  // 👮 Scene 2 — the police station
  { id: 'hello', label: 'Hello.', role: 'hear', chunk: { en: 'Hello.', es: 'Hola.', fr: 'Bonjour.' } },
  { id: 'how-can-i-help', label: 'How can I help you?', role: 'hear', chunk: { en: 'How can I help you?', es: '¿En qué puedo ayudarle?', fr: 'Comment puis-je vous aider ?' } },
  { id: 'phone-stolen', label: 'My phone was stolen.', role: 'say', chunk: { en: 'My phone was stolen.', es: 'Me han robado el teléfono.', fr: 'On m’a volé mon téléphone.' } },
  { id: 'where-happen', label: 'Where did it happen?', role: 'hear', chunk: { en: 'Where did it happen?', es: '¿Dónde ha ocurrido?', fr: 'Ça s’est passé où ?' } },
  { id: 'on-the-bus', label: 'On the bus', role: 'hear', chunk: { en: 'On the bus', es: 'En el autobús', fr: 'Dans le bus' } },
  { id: 'this-morning', label: 'this morning', role: 'hear', chunk: { en: 'this morning', es: 'esta mañana', fr: 'ce matin' } },
  { id: 'report-q', label: 'Do you want to report it?', role: 'hear', chunk: { en: 'Do you want to report it?', es: '¿Quiere denunciarlo?', fr: 'Vous voulez faire une déclaration ?' } },
  { id: 'yes', label: 'Yes', role: 'hear', chunk: { en: 'Yes', es: 'Sí', fr: 'Oui' } },
  { id: 'want-report', label: 'I want to report it.', role: 'say', chunk: { en: 'I want to report it.', es: 'quiero denunciarlo.', fr: 'je veux faire une déclaration.' } },
  { id: 'do-you-have', label: 'Do you have', role: 'hear', chunk: { en: 'Do you have', es: 'Tiene', fr: 'Vous avez' } },
  { id: 'your-passport', label: 'your passport', role: 'hear', chunk: { en: 'your passport', es: 'su pasaporte', fr: 'votre passeport' } },
  { id: 'i-have', label: 'I have', role: 'hear', chunk: { en: 'I have', es: 'tengo', fr: 'j’ai' } },
  { id: 'my-passport', label: 'my passport', role: 'hear', chunk: { en: 'my passport', es: 'mi pasaporte', fr: 'mon passeport' } },
  { id: 'okay', label: 'Okay.', role: 'hear', chunk: { en: 'Okay.', es: 'De acuerdo.', fr: 'D’accord.' } },
  { id: 'start-report', label: 'Let’s start the report.', role: 'hear', chunk: { en: "Let's start the report.", es: 'Empecemos con la denuncia.', fr: 'On commence la déclaration.' } },
];

/**
 * Context only — met with their meaning (a card, or the supported conversation) but deliberately never TESTED: the
 * passer-by's answer ("It's near here, on the left." — its card; the case file draws near · left once it is said),
 * the goodbyes ("Good luck!" — luck / suerte / chance are taught nowhere; the brief: context only, no drill) and the
 * officer's closing line ("Okay. Let's start the report." — "the report" is the file, a noun: `report#noun` is not this
 * mission's "to report it"). Every other chunk is covered or verified prior — or the chip (below).
 */
export const M25_CONTEXT_ONLY: readonly string[] = ['near-here', 'good-luck', 'start-report'];

/** The one chunk carried by the 💡 Recommendation chip — never taught (no card), never decisive, never prior. */
export const M25_CHIP_ONLY: readonly string[] = ['you-should'];
