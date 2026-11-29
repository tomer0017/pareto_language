import { item, npc, tool, you, type MissionSpec } from '../author.js';
import {
  CANT_FIND_CORE, N_HAPPEN, N_HELP, N_LOSE, N_LUCK, N_NEAR, N_OKAY, N_PASSPORT, N_POLICE, N_REPORT, N_START, REPORT_CORE, STOLEN_CORE,
  Y_BUS, Y_CANT_FIND, Y_PASSPORT, Y_PHONE_STOLEN, Y_REPORT, Y_STOLEN, Y_WHERE_POLICE, m25Steps,
} from '../practiceLost.js';

/**
 * Lost / Stolen / Police — ONE SHORT SURVIVAL STORY: the phone is gone; the learner says it is missing, that they think
 * it was stolen, finds the police, tells them, says where and when, and opens a report. Two locked conversations
 * (mission25.test.ts pins them word for word); the journey around them is `m25Steps` (practiceLost.ts), with its
 * 📁 CASE FILE. Polite register (vous / usted).
 *
 * One turn keeps a conversation-help tool ("What does that mean?" — the officer repeats "Where did it happen?" slowly):
 * it is the only mission that uses it, and every help tool recurs in the Core dialogues (core30.test.ts).
 *
 * Each learner sentence keeps its id; three are now said whole as their reusable core ("I can't find my phone.", "I
 * think it was stolen.", "I want to report it.") and the conversation wraps them ("No. …", "I don't know. …",
 * "Yes, …"). The two swap-in variants (a lost passport, a wallet) are retired: neither "lost" nor "wallet" is
 * guaranteed anywhere, and the story is one phone.
 * AI linguistic review completed; native review still recommended.
 */
const CANT_FIND = item('phrase.lost.cant-find', ...CANT_FIND_CORE);
const WAS_STOLEN = item('phrase.lost.was-stolen', ...STOLEN_CORE);
const WHERE_POLICE = item('phrase.lost.where-police', ...Y_WHERE_POLICE);
const PHONE_STOLEN = item('phrase.lost.phone-stolen', ...Y_PHONE_STOLEN);
const ON_THE_BUS = item('phrase.lost.on-the-bus', ...Y_BUS);
const WANT_REPORT = item('phrase.lost.want-report', ...REPORT_CORE);
const HAVE_PASSPORT = item('phrase.lost.have-passport', ...Y_PASSPORT);

export const LOST_STOLEN: MissionSpec = {
  day: 37,
  title: ['אבד, נגנב, משטרה', 'Lost / Stolen / Police'],
  icon: '🚓',
  numbered: true,
  // Two lines — no phrase list, no explanation page, no fact of the story.
  intro: [
    ['📱 הטלפון שלך נעלם.', '📱 Your phone is gone.'],
    ['🆘 תשיג עזרה.', '🆘 Get help.'],
  ],
  cta: ['לבקש עזרה', 'Get help'],
  scenes: [
    {
      id: 'asking-for-help',
      receipt: ['אמרת שהטלפון חסר, שאתה חושב שגנבו אותו, ושאלת איפה המשטרה.', 'You said your phone is missing, that you think it was stolen, and asked where the police are.'],
      // Each turn is a real decision: one line of this story that does not fit here — a miss is asked again, slowly,
      // and the same choice comes back. No recovery branch, no alternative answer.
      lines: [
        npc(...N_OKAY),
        you(CANT_FIND, { say: Y_CANT_FIND, wrong: [WAS_STOLEN] }),
        npc(...N_LOSE),
        you(WAS_STOLEN, { say: Y_STOLEN, wrong: [WHERE_POLICE] }),
        npc(...N_POLICE),
        you(WHERE_POLICE, { wrong: [CANT_FIND] }),
        npc(...N_NEAR),
        you(tool('thank-you'), { wrong: [WHERE_POLICE] }),
        npc(...N_LUCK),
      ],
    },
    {
      id: 'police-station',
      receipt: ['דיווחת במשטרה: מה נגנב, איפה ומתי — ושאתה רוצה לדווח.', 'You told the police: what was stolen, where and when — and that you want to report it.'],
      lines: [
        npc(...N_HELP),
        you(PHONE_STOLEN, { wrong: [WHERE_POLICE] }),
        // At natural speed (as before this pass): the one turn that also offers a conversation-help tool — "What does
        // that mean?" — and the officer says the SAME line again, slowly. No new line; the toolkit stays global.
        npc(...N_HAPPEN, 'fast'),
        you(ON_THE_BUS, { wrong: [WANT_REPORT], rec: { tool: 'what-mean', npc: N_HAPPEN } }),
        npc(...N_REPORT),
        you(WANT_REPORT, { say: Y_REPORT, wrong: [ON_THE_BUS] }),
        npc(...N_PASSPORT),
        you(HAVE_PASSPORT, { wrong: [PHONE_STOLEN] }),
        npc(...N_START),
      ],
    },
  ],
  // The other people's answered lines, whole, as they are played before the learner answers.
  hear: [
    item('reply.lost.are-you-okay', ...N_OKAY),
    item('reply.lost.did-you-lose-it', ...N_LOSE),
    item('reply.lost.go-to-police', ...N_POLICE),
    item('reply.lost.how-can-i-help', ...N_HELP),
    item('reply.lost.where-happen', ...N_HAPPEN),
    item('reply.lost.want-to-report', ...N_REPORT),
    item('reply.lost.have-passport-q', ...N_PASSPORT),
  ],
  steps: m25Steps,
};
