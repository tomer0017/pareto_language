import { fromItems, item, npc, you, type MissionSpec } from '../author.js';
import { DAY10_ITEMS } from '../day10.js';
import { DAY10_ES_ITEMS } from '../es/day10.js';
import { DAY10_FR_ITEMS } from '../fr/day10.js';
import {
  N_ARE_YOU_HURT, N_CALM_HURT, N_END, N_ON_WAY_WHERE, N_SERVICES, N_STAY, N_WHATS_WRONG, N_WHERE, N_WHICH, Y_AMBULANCE, Y_HELP, Y_HURT, Y_HURT_SAID, Y_POLICE, Y_STATION, Y_STAY, m27Steps,
} from '../practiceEmergency.js';

/**
 * Emergency — ONE SHORT SOS CALL: ask for help, say who is hurt, ask for an ambulance, give your location, understand the
 * instruction to stay. One locked conversation (mission27.test.ts pins it word for word, in every language and in the
 * Hebrew support); the journey around it is `m27Steps` (practiceEmergency.ts), with its 🚨 EMERGENCY CALL board. Polite
 * register (vous / usted).
 *
 * The learner's lines keep their sentence ids (practice history stays theirs). "Call the police!" stays a sentence of
 * the mission — the other service, a real choice, never a tool. "Please call a doctor.", "Where is the hospital?" and the
 * dispatcher's fragments ("Stay calm, help is coming.", "An ambulance is on the way.", "Stay there.") are archived
 * (retired.ts): one call, no hospital, no doctor, and "on the way" is context only.
 * AI linguistic review completed; native review still recommended.
 */
const NEED_HELP = item('phrase.emerg.need-help', ...Y_HELP);
const SOMEONE_HURT = item('phrase.emerg.someone-hurt', ...Y_HURT);
const CALL_AMBULANCE = item('phrase.emerg.call-ambulance', ...Y_AMBULANCE);
const IM_AT = item('phrase.emerg.im-at-station', ...Y_STATION);
const STAY_HERE = item('phrase.emerg.stay-here', ...Y_STAY);
const CALL_POLICE = item('phrase.emerg.call-police', ...Y_POLICE);
/** Verified prior (Mission 06) — a line that answers nothing in this call. */
const ON_HOLIDAY = fromItems('phrase.border.on-holiday', DAY10_ITEMS, DAY10_FR_ITEMS, DAY10_ES_ITEMS);

export const EMERGENCY: MissionSpec = {
  day: 26,
  title: ['חירום', 'Emergency'],
  icon: '🚨',
  numbered: true,
  // Two lines — no phrase list, no explanation page, no fact of the call.
  intro: [
    ['🚨 שיחת חירום.', '🚨 Emergency call.'],
    ['🆘 תשיג עזרה.', '🆘 Get help.'],
  ],
  cta: ['להתקשר', 'Call'],
  scenes: [{
    id: 'emergency',
    receipt: ['שיחת חירום שלמה: ביקשת עזרה, אמרת שמישהו נפצע, ביקשת אמבולנס, אמרת איפה אתה — ואתה נשאר במקום.', 'A complete emergency call: you asked for help, said someone is hurt, asked for an ambulance, said where you are — and you are staying put.'],
    // Each turn is a real decision: one line that does not fit here — a miss is asked again, slowly, and the same choice
    // comes back. No help tool, no alternative answer.
    lines: [
      npc(...N_SERVICES),
      you(NEED_HELP, { wrong: [ON_HOLIDAY] }),
      npc(...N_CALM_HURT),
      you(SOMEONE_HURT, { say: Y_HURT_SAID, wrong: [STAY_HERE] }),
      npc(...N_WHICH),
      you(CALL_AMBULANCE, { wrong: [CALL_POLICE] }),
      npc(...N_ON_WAY_WHERE),
      you(IM_AT, { wrong: [CALL_AMBULANCE] }),
      npc(...N_STAY),
      you(STAY_HERE, { wrong: [IM_AT] }),
      npc(...N_END),
    ],
  }],
  // The dispatcher's questions, as they are played before the learner answers — never "on the way".
  hear: [
    item('reply.emerg.services', ...N_SERVICES),
    item('reply.emerg.whats-wrong', ...N_WHATS_WRONG),
    item('reply.emerg.are-you-hurt', ...N_ARE_YOU_HURT),
    item('reply.emerg.ambulance-or-police', ...N_WHICH),
    item('reply.emerg.where-you', ...N_WHERE),
  ],
  steps: m27Steps,
};
