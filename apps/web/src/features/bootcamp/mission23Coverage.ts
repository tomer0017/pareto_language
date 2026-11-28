import type { CoverageConcept } from './mission01Coverage.js';

/**
 * Mission 23 — Opinions, Feelings & Reactions: the dialogue coverage specification, on the Mission 01 pattern (the
 * counting and the rule live in `mission01Coverage.ts`; this file names the chunks of THIS conversation, in each
 * language's own words).
 *
 * say = the five production tools — "I think it's too expensive." · "I don't think so." · "Because it's only one
 * hour." · "Maybe." + "I'm not sure" (one tool: the hesitation) · "Okay, let's do it.". Everything else is `hear`:
 *   - the friend's lines (comprehension — the offer, the disagreement, why, the second tour, free, six, the heat,
 *     are you coming, the persuasion, the goodbye);
 *   - the SECONDARY learner lines — "Yes, I like it.", "At six? That's strange.", "I'm tired" — said in the supported
 *     conversation, never production targets of their own, so held to the comprehension standard.
 * Every word of every line belongs to one of these chunks (a test proves it).
 *
 * A chunk is accounted for in one of three ways (mission23.test.ts):
 *   - VERIFIED PRIOR — Missions 01–22 really taught it (`learnedBefore(lang, 23)`): used, not re-taught;
 *   - COVERED here — the standard rule (`coverageOf`);
 *   - CONTEXT ONLY (`M23_CONTEXT_ONLY`) — met with its meaning, deliberately never tested.
 */
export const M23_CONCEPTS: readonly CoverageConcept[] = [
  // 🚤 The boat tour
  { id: 'look', label: 'Look', role: 'hear', chunk: { en: 'Look', es: 'Mira', fr: 'Regarde' } },
  { id: 'boat-tour', label: 'a boat tour', role: 'hear', chunk: { en: 'a boat tour', es: 'un paseo en barco', fr: 'un tour en bateau' } },
  { id: 'fifty-euros', label: 'fifty euros', role: 'hear', chunk: { en: 'fifty euros', es: 'cincuenta euros', fr: 'cinquante euros' } },
  { id: 'what-do-you-think', label: 'What do you think?', role: 'hear', chunk: { en: 'What do you think?', es: '¿Qué te parece?', fr: 'Tu en penses quoi ?' } },
  { id: 'too-expensive', label: 'I think it’s too expensive.', role: 'say', chunk: { en: "I think it's too expensive.", es: 'Creo que es demasiado caro.', fr: 'Je pense que c’est trop cher.' } },
  { id: 'really', label: 'Really?', role: 'hear', chunk: { en: 'Really?', es: '¿De verdad?', fr: 'Vraiment ?' } },
  { id: 'good-price', label: 'I think it’s a good price.', role: 'hear', chunk: { en: "I think it's a good price.", es: 'Yo creo que es un buen precio.', fr: 'Moi, je pense que c’est un bon prix.' } },
  { id: 'dont-think-so', label: 'I don’t think so.', role: 'say', chunk: { en: "I don't think so.", es: 'No lo creo.', fr: 'Je ne crois pas.' } },
  { id: 'why', label: 'Why?', role: 'hear', chunk: { en: 'Why?', es: '¿Por qué?', fr: 'Pourquoi ?' } },
  { id: 'because', label: 'Because it’s only one hour.', role: 'say', chunk: { en: "Because it's only one hour.", es: 'Porque es solo una hora.', fr: 'Parce que c’est seulement une heure.' } },
  // 🚶 The walking tour
  { id: 'thats-true', label: 'That’s true.', role: 'hear', chunk: { en: "That's true.", es: 'Es verdad.', fr: 'C’est vrai.' } },
  { id: 'this-one', label: 'Look at this one', role: 'hear', chunk: { en: 'Look at this one', es: 'Mira este', fr: 'Regarde celui-ci' } },
  { id: 'walking-tour', label: 'a walking tour', role: 'hear', chunk: { en: 'a walking tour', es: 'un paseo a pie', fr: 'une visite à pied' } },
  { id: 'do-you-like-it', label: 'Do you like it?', role: 'hear', chunk: { en: 'Do you like it?', es: '¿Te gusta?', fr: 'Ça te plaît ?' } },
  { id: 'yes-i-like-it', label: 'Yes, I like it.', role: 'hear', chunk: { en: 'Yes, I like it.', es: 'Sí, me gusta.', fr: 'Oui, ça me plaît.' } },
  { id: 'its-free', label: 'It’s free. (no cost)', role: 'hear', chunk: { en: "It's free.", es: 'Es gratis.', fr: 'C’est gratuit.' } },
  { id: 'starts-at-six', label: 'But it starts at six in the morning.', role: 'hear', chunk: { en: 'But it starts at six in the morning.', es: 'Pero empieza a las seis de la mañana.', fr: 'Mais ça commence à six heures du matin.' } },
  { id: 'at-six', label: 'At six?', role: 'hear', chunk: { en: 'At six?', es: '¿A las seis?', fr: 'À six heures ?' } },
  { id: 'strange', label: 'That’s strange.', role: 'hear', chunk: { en: "That's strange.", es: 'Qué raro.', fr: 'C’est bizarre.' } },
  { id: 'heat', label: 'It’s because of the heat.', role: 'hear', chunk: { en: "It's because of the heat.", es: 'Es por el calor.', fr: 'C’est à cause de la chaleur.' } },
  { id: 'are-you-coming', label: 'Are you coming?', role: 'hear', chunk: { en: 'Are you coming?', es: '¿Vienes?', fr: 'Tu viens ?' } },
  { id: 'maybe', label: 'Maybe.', role: 'say', chunk: { en: 'Maybe.', es: 'Quizás.', fr: 'Peut-être.' } },
  { id: 'not-sure', label: 'I’m not sure', role: 'say', chunk: { en: "I'm not sure", es: 'No estoy seguro', fr: 'Je ne suis pas sûr' } },
  { id: 'tired', label: 'I’m tired.', role: 'hear', chunk: { en: "I'm tired.", es: 'estoy cansado.', fr: 'je suis fatigué.' } },
  // ✅ The decision
  { id: 'come-on', label: 'Come on', role: 'hear', chunk: { en: 'Come on', es: 'Venga', fr: 'Allez' } },
  { id: 'two-hours-free', label: 'it’s only two hours, and it’s free', role: 'hear', chunk: { en: "it's only two hours, and it's free.", es: 'son solo dos horas, y es gratis.', fr: 'c’est seulement deux heures, et c’est gratuit.' } },
  { id: 'lets-do-it', label: 'Okay, let’s do it.', role: 'say', chunk: { en: "Okay, let's do it.", es: 'Vale, vamos.', fr: 'D’accord, on y va.' } },
  { id: 'great', label: 'Great!', role: 'hear', chunk: { en: 'Great!', es: '¡Genial!', fr: 'Super !' } },
  { id: 'see-you-at-six', label: 'See you at six!', role: 'hear', chunk: { en: 'See you at six!', es: '¡Nos vemos a las seis!', fr: 'À six heures !' } },
];

/**
 * Context only — met with their meaning (a card, or the supported conversation) but deliberately never TESTED: the
 * second tour's line ("That's true. Look at this one — a walking tour. Do you like it?" — its card; the board names
 * the tour), the learner's "Yes, I like it." (a confidence moment in the conversation: verified prior in EN / ES,
 * in FR prior word by word with the like sense — "Ça vous plaît ici ?", Mission 11 — never drilled: no like lesson),
 * and the goodbye ("Great! See you at six!" — the brief: comprehension / context only, no production drill). Every
 * other chunk is covered or verified prior.
 */
export const M23_CONTEXT_ONLY: readonly string[] = ['thats-true', 'this-one', 'walking-tour', 'do-you-like-it', 'yes-i-like-it', 'great', 'see-you-at-six'];
