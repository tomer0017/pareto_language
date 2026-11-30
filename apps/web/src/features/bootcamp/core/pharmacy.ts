import { item, npc, tool, you, type MissionSpec } from '../author.js';
import { N_ALLERGIES, N_BETTER, N_ELSE, N_INSTRUCTIONS, N_MATTER, N_MAY_HELP, Y_ALLERGIC, Y_COLD, Y_HEADACHE, Y_HOW_OFTEN, m26Steps } from '../practicePharmacy.js';

/**
 * Pharmacy & Health — ONE SHORT PHARMACY VISIT: say what's wrong, state the allergy, ask how often, understand the
 * instruction, ask for one more thing. One locked conversation (mission26.test.ts pins it word for word); the journey
 * around it is `m26Steps` (practicePharmacy.ts), with its 💊 PHARMACY CARD. Polite register (vous / usted).
 *
 * The one approved normalisation of the brief's dialogue: the instruction refers to no object — EN "Please follow the
 * instructions." (no label), FR "Suivez bien les instructions." (no notice), ES "Siga las instrucciones." (no prospecto),
 * HE "תפעל לפי ההוראות." (no leaflet).
 *
 * The learner's four lines keep their sentence ids (practice history stays theirs); the swap-in symptoms ("I have a
 * stomach ache.", "It hurts here."), the separate dosage lines and "You should see a doctor." are archived (retired.ts):
 * one visit, no symptom list, no "should".
 * AI linguistic review completed; native review still recommended.
 */
const HEADACHE = item('phrase.pharm.headache', ...Y_HEADACHE);
const ALLERGIC = item('phrase.pharm.allergic-penicillin', ...Y_ALLERGIC);
const HOW_OFTEN = item('phrase.pharm.how-often', ...Y_HOW_OFTEN);
const COLD = item('phrase.pharm.something-for', ...Y_COLD);

export const PHARMACY: MissionSpec = {
  day: 25,
  title: ['בית מרקחת ובריאות', 'Pharmacy & Health'],
  icon: '💊',
  numbered: true,
  // Two lines — no phrase list, no symptom list, no fact of the visit.
  intro: [
    ['💊 אתה בבית מרקחת.', '💊 You’re at a pharmacy.'],
    ['🤕 תגיד מה קרה.', '🤕 Tell them what’s wrong.'],
  ],
  cta: ['להיכנס', 'Walk in'],
  scenes: [
    {
      id: 'pharmacy',
      receipt: ['אמרת מה קרה ועל האלרגיה, שאלת כל כמה זמן — וביקשת עוד דבר.', 'You said what’s wrong and your allergy, asked how often — and asked for one more thing.'],
      // Each turn is a real decision: one line of this visit that does not fit here — a miss is asked again, slowly,
      // and the same choice comes back. No help tool, no alternative answer.
      lines: [
        npc(...N_MATTER),
        you(HEADACHE, { wrong: [HOW_OFTEN] }),
        npc(...N_ALLERGIES),
        you(ALLERGIC, { wrong: [HEADACHE] }),
        npc(...N_MAY_HELP),
        you(HOW_OFTEN, { wrong: [ALLERGIC] }),
        npc(...N_INSTRUCTIONS),
        you(tool('thank-you'), { wrong: [HEADACHE] }),
        npc(...N_ELSE),
        you(COLD, { wrong: [ALLERGIC] }),
        npc(...N_BETTER),
      ],
    },
  ],
  // The pharmacist's answered lines, whole, as they are played before the learner answers.
  hear: [
    item('reply.pharm.whats-matter', ...N_MATTER),
    item('reply.pharm.any-allergies', ...N_ALLERGIES),
    item('reply.pharm.may-help', ...N_MAY_HELP),
    item('reply.pharm.instructions', ...N_INSTRUCTIONS),
    item('reply.pharm.anything-else', ...N_ELSE),
  ],
  steps: m26Steps,
};
