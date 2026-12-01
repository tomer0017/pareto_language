/**
 * The integration missions of the Core 30 — Arrival Day (10), Everyday Day (18), City & Conversation (24), No Subtitles
 * (28), the Dress Rehearsal (29) and the capstone, A Complete Day Abroad Alone (30). Each now lives in its own file;
 * this module only points to them. They are retrieval, not lessons: EVERY learner line is a sentence an earlier mission
 * already taught (same id, same wording), in a new combination.
 */

/** Arrival Day (Mission 10) is an adaptive checkpoint of its own: see `arrivalDay.ts`. */
export { ARRIVAL_DAY } from './arrivalDay.js';

/** Everyday Day (Mission 18) is a sampled adaptive checkpoint of its own: see `everydayDay.ts`. */
export { EVERYDAY_DAY } from './everydayDay.js';

/** City & Conversation (Mission 24) is an adaptive city checkpoint of its own: see `cityDay.ts`. */
export { CITY_CONVERSATION } from './cityDay.js';

/** No Subtitles (Mission 28) is a performance mission of its own: see `noSubtitlesDay.ts`. */

/** The Dress Rehearsal (Mission 29) is one continuous evening of its own: see `dressRehearsal.ts`. */

/** A Complete Day Abroad Alone (Mission 30) — the capstone, one complete day and ✅ YOU'RE READY: see `completeDay.ts`. */
export { COMPLETE_DAY } from './completeDay.js';
