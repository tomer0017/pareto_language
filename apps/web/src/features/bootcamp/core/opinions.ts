import { item, npc, you, type MissionSpec } from '../author.js';
import {
  N_BOAT, N_COME_ON, N_FREE_SIX, N_GOOD_PRICE, N_GREAT, N_HEAT, N_WALKING, N_WHY, Y_NOT_SURE, Y_STRANGE, m23Steps,
} from '../practiceOpinions.js';

/**
 * Opinions, Feelings & Reactions — A REAL SOCIAL DECISION: a friend suggests a tour; the learner gives an opinion,
 * disagrees, gives a reason, hesitates — and decides. One locked conversation (mission23.test.ts pins it word for
 * word); the journey around it is `m23Steps` (practiceOpinions.ts). Informal register (tu / tú).
 *
 * Every learner sentence keeps its id and wording (all four languages): the City & Conversation and Complete Day
 * checkpoints reuse "I think it's too expensive.", "I don't think so.", "Because it's only one hour.", "I'm not
 * sure." — and "Of course!" / "I don't like it." (kept as sentences of this mission for them; never taught or tested
 * here, and a sentence list is never prior learning).
 * AI linguistic review completed; native review still recommended.
 */
const THINK_EXPENSIVE = item('phrase.opin.i-think-expensive', "I think it's too expensive.", 'Je pense que c’est trop cher.', 'Creo que es demasiado caro.', 'אני חושב שזה יקר מדי.',
  ['I think ___ — כל דעה מתחילה ככה.', 'I think ___ — every opinion starts like this.']);
const DONT_THINK_SO = item('phrase.opin.dont-think-so', "I don't think so.", 'Je ne crois pas.', 'No lo creo.', 'לא נראה לי.');
const BECAUSE = item('phrase.opin.because', "Because it's only one hour.", 'Parce que c’est seulement une heure.', 'Porque es solo una hora.', 'כי זה רק שעה אחת.',
  ['Because ___ — התשובה לכל "למה?"', 'Because ___ — the answer to every "why?"']);
const LIKE_IT = item('phrase.opin.i-like-it', 'Yes, I like it.', 'Oui, ça me plaît.', 'Sí, me gusta.', 'כן, זה מוצא חן בעיניי.');
const DONT_LIKE_IT = item('phrase.opin.dont-like-it', "I don't like it.", 'Ça ne me plaît pas.', 'No me gusta.', 'זה לא מוצא חן בעיניי.');
const STRANGE = item('phrase.opin.thats-strange', "That's strange.", 'C’est bizarre.', 'Qué raro.', 'זה מוזר.');
const NOT_SURE = item('phrase.opin.not-sure', "I'm not sure.", 'Je ne suis pas sûr.', 'No estoy seguro.', 'אני לא בטוח.',
  ['כשאתה לא יודע מה אתה חושב — זו תשובה שלמה.', 'When you do not know what you think — this is a complete answer.']);
const LETS_DO_IT = item('phrase.opin.lets-do-it', "Okay, let's do it.", 'D’accord, on y va.', 'Vale, vamos.', 'בסדר, הולכים על זה.');
const OF_COURSE = item('phrase.opin.of-course', 'Of course!', 'Bien sûr !', '¡Claro!', 'ברור!');

export const OPINIONS: MissionSpec = {
  day: 36,
  title: ['דעות, רגשות ותגובות', 'Opinions, Feelings & Reactions'],
  icon: '💭',
  numbered: true,
  // A decision with a friend — no phrase list, no grammar, none of the tours' facts.
  intro: [
    ['לחבר שלך יש שני רעיונות לסיור.', 'Your friend has two tour ideas.'],
    ['תגיד מה אתה חושב — ותחליטו יחד.', 'Say what you think — and decide together.'],
  ],
  cta: ['לבחור סיור', 'Pick a tour'],
  scenes: [{
    id: 'choosing-a-tour',
    receipt: ['אמרת מה אתה חושב, לא הסכמת, הסברת למה, התלבטת — והחלטת.', 'You said what you think, disagreed, explained why, hesitated — and decided.'],
    // Each turn is a real decision: one line of this conversation that does not fit here — a miss is asked again,
    // slowly, and the same choice comes back. No alternative answer, no recovery branch.
    lines: [
      npc(...N_BOAT),
      you(THINK_EXPENSIVE, { wrong: [BECAUSE] }),
      npc(...N_GOOD_PRICE),
      you(DONT_THINK_SO, { wrong: [LIKE_IT] }),
      npc(...N_WHY),
      you(BECAUSE, { wrong: [DONT_THINK_SO] }),
      npc(...N_WALKING),
      you(LIKE_IT, { wrong: [BECAUSE] }),
      npc(...N_FREE_SIX, 'fast'),
      you(STRANGE, { say: Y_STRANGE, wrong: [THINK_EXPENSIVE] }),
      npc(...N_HEAT),
      you(NOT_SURE, { say: Y_NOT_SURE, wrong: [BECAUSE] }),
      npc(...N_COME_ON),
      you(LETS_DO_IT, { wrong: [THINK_EXPENSIVE] }),
      npc(...N_GREAT),
    ],
  }],
  // Not turns of the scene: sentences the checkpoints reuse under this mission's ids.
  extra: [OF_COURSE, DONT_LIKE_IT],
  // The friend's answered lines, whole, as they are played before the learner answers.
  hear: [
    item('reply.opin.boat-offer', ...N_BOAT),
    item('reply.opin.good-price', ...N_GOOD_PRICE),
    item('reply.opin.why', ...N_WHY),
    item('reply.opin.walking-tour', ...N_WALKING),
    item('reply.opin.free-at-six', ...N_FREE_SIX),
    item('reply.opin.heat-coming', ...N_HEAT),
    item('reply.opin.come-on', ...N_COME_ON),
  ],
  steps: m23Steps,
};
