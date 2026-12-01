import type { LocalizedText } from '@ready/content-schema';
import type { CheckpointPlan } from './checkpoint.js';
import type { CityPlan } from './cityCheckpoint.js';
import type { NoSubtitlesPlan } from './noSubtitles.js';

/**
 * Mission content model (Sprint 7 — Deep Moment System).
 * A mission is pure data; the MissionPlayer renders it. Dialogues are TREES rendered one
 * line at a time (visual-novel): the user never sees the conversation in advance, choices
 * branch (wrong picks can route through recovery beats), and expected replies are trained
 * as first-class comprehension steps.
 */

export interface BootcampItem {
  id: string;
  text: string;
  meaning: LocalizedText;
  tip?: LocalizedText;
}

export interface DialogueChoice {
  /** The spoken line in the LEARNING language (English in the en pilot, French in a fr mission). */
  en: string;
  /** Legacy Hebrew translation. Prefer `tr` (app-language-aware). Kept for the English missions. */
  he: string;
  /** Translation in the learner's APP language ({en,he,…}). Set by non-English missions so an
   *  English-UI learner reads an English gloss, a Hebrew-UI learner a Hebrew one. When absent, the
   *  engine falls back to {en: this.en, he: this.he} — which is exactly right for English missions. */
  tr?: LocalizedText;
  itemId?: string;      // the item this line trains (scoring)
  correct: boolean;
  next: string;         // branch target — wrong choices route to recovery beats, never dead-end
  coach?: LocalizedText; // coaching-mode only: why this pick is more/less useful (never "wrong")
}

export interface DialogueNodeB {
  id: string;
  who: 'npc' | 'you';
  /** The spoken line in the LEARNING language (English in the en pilot, French in a fr mission). */
  en: string;
  /** Legacy Hebrew translation. Prefer `tr` (app-language-aware); kept for the English missions. */
  he: string;
  /** Translation in the learner's APP language ({en,he,…}) — see DialogueChoice.tr. */
  tr?: LocalizedText;
  /** A scene transition ("Later…") in the APP language: shown above the line, never spoken — it is
   *  not something the other speaker says. */
  cue?: LocalizedText;
  fast?: boolean;       // natural speed
  slow?: boolean;       // deliberately slowed (recovery beats)
  next?: string;        // linear advance (npc lines / scripted you-lines)
  choices?: DialogueChoice[];
  end?: boolean;
}

export interface BootcampDialogue {
  id: string;
  start: string;
  nodes: DialogueNodeB[];
  /** Coaching mode: label recovery lines as survival tools, and after each pick
   *  explain why it's more/less useful before continuing. Opt-in — no current mission enables it
   *  (it belonged to the retired Recovery Toolkit mission); every mission runs as-is. */
  coaching?: boolean;
  /** A checkpoint scene: the other speaker's line is NOT translated before the learner answers. */
  cold?: boolean;
}

/**
 * Optional intro/review video for a mission (Sprint: video-first). Lives in public/ and is
 * found by convention — `videos/{language}/{language}_{mission number}.mp4`, see
 * `features/videos/videoConvention.ts` — never written into mission content. Entirely optional — a mission
 * without a video plays exactly as before, and a missing/failed file degrades gracefully.
 */
export interface BootcampVideo {
  src: string;                     // the URL to play (the resolver returns it with the site base)
  title?: LocalizedText | string;
  language?: string;
  type?: string;
}

/**
 * One building-block word for a `prime` step — a short, high-value particle/word taught IN THE
 * LEARNING LANGUAGE so a near-beginner recognizes the pieces before meeting a longer sentence.
 * These are deliberately NEW small atoms (e.g. "I", "milk", "avec"), not duplicated full sentences:
 * the assembled sentence itself references a canonical mission item via `prime.buildFromItemId`.
 */
export interface PrimeWord {
  /** Stable, language-independent concept this word realizes (`direction.left`). Languages are
   *  compared by KEY, never by array position — so "same word list" is a semantic claim a test can
   *  check. A key starting with a language code (`fr.seventy`) is deliberately language-specific. */
  key?: string;
  text: string;               // the word/particle in the learning language ("milk", "avec")
  meaning: LocalizedText;     // gloss ({en, he, …})
  emoji?: string;             // optional picture (adds a visual hook; degrades gracefully)
  /** An approved picture (public path) of what the line MEANS — a teaching card shows it in place of
   *  the emoji, so the meaning is seen before the line is ever tested. */
  image?: string;
  /** `true` = a whole LINE of the conversation taught with its picture (a teaching card), not a
   *  building-block word — so it is left out of the new-vs-review vocabulary tracking. */
  line?: boolean;
  /** `true` = a QUICK REVIEW of a word introduced in an earlier mission (shown with a ♻️ hint),
   *  not brand-new vocabulary. Keeps later missions from re-teaching the same word as if unseen.
   *  Enforced by `prime.test.ts`: a review word must actually have appeared earlier. */
  review?: boolean;
}

/** A line the app speaks: the learning-language text plus its glosses (same shape as a dialogue line). */
export interface SpokenLine {
  en: string;           // the spoken line in the LEARNING language
  he: string;
  tr?: LocalizedText;
  /** How it is SAID, where that is the point (the conversation's own `fast` / `slow` beats, in
   *  practice): 'fast' = natural speed, 'slow' = deliberately slowed after the learner asked. Absent =
   *  the game's usual speed. Pure data: today it sets the speech rate (`spokenRate`); a recorded-audio
   *  resolver can use it to pick the 'normal' or 'slow' take of the same line. */
  pace?: 'fast' | 'slow';
}

/** Quick Reply — hear a question (or read a situation), tap the right RESPONSE. The buttons are
 *  learner sentences in the target language, never translations. */
export interface QuickReplyRound {
  /** The NPC line, as one of the mission's own "you will hear" sentences… */
  promptItemId?: string;
  /** …or a line written for this round… */
  npc?: SpokenLine;
  /** …or no audio at all: a situation described in the app language ("You are lost…"). */
  situation?: LocalizedText;
  /** Optional situation illustration, never an answer cue. */
  situationImage?: string;
  /** A tiny chip on the other person's line naming its FUNCTION ("💡 Recommendation") — shown with the line, never
   *  spoken, never a gate, never a translation. For a line whose wording the learner was never taught (Mission 25's
   *  "You should go to the police."): the chip carries the function, the rest of the line carries the answer. */
  note?: LocalizedText;
  options: { itemId: string; correct: boolean; /** what the button says, when it wraps the sentence */ text?: string }[];
}

/** Visual Match — hear something, tap the tile that shows it. Up to 9 tiles (3×3). */
export interface MatchTile {
  id: string;
  /** Previously established value, never inferred from the correct answer. */
  current?: boolean;
  label?: string;       // "€15.50", a word, a number
  emoji?: string;
  image?: string;       // public path under the deploy base, e.g. "images/mission02/one-box.jpg"
  alt?: string;         // what the picture shows — the tile's accessible name when it has no label
  scale?: number;       // emoji size multiplier — so a large cup is visibly larger than a medium one
  /** A few app-language words under the picture ("I have it ✓") — what the tile MEANS, where the
   *  picture alone would be a guess. Same tile in every learning language. */
  caption?: LocalizedText;
}

/** Customize — hear an order, then set each add-in ✓ or ✕ ("Milk, no sugar." → milk ✓ · sugar ✕).
 *  "With / without" learned by doing, not by reading. */
export interface CustomizeOption {
  id: string;
  emoji: string;
  image?: string;
  /** The add-in's name in the app language (the target word is what is heard, not shown). */
  label: LocalizedText;
}
export interface CustomizeRound {
  audio: SpokenLine;
  /** The options that are ✓ in this order; every other option is ✕. */
  on: string[];
  itemId?: string;
}

/** One Visual Match round. `show` limits the round to some of the step's tiles — the meaning and its
 *  own contrast (iced vs hot), so no other tile can also be a fair answer. One tile shown = a TEACHING
 *  round: hear it, see what it means, tap it; it cannot be missed. */
export interface VisualMatchRound {
  audio: SpokenLine;
  correct: string;
  itemId?: string;
  show?: string[];
  /** The line the answer IS (when `audio` is the question): shown with its meaning, and said, after a pick. */
  reinforce?: SpokenLine;
  /** What the round is ABOUT (one hobby, one object), drawn above the tiles — never an answer: the
   *  tiles are the answers. An approved picture, or its placeholder emoji until the artwork exists. */
  picture?: { emoji?: string; image?: string };
}

/** Swap It — one sentence frame, several slot values: the sentence is an engine, not a fixed line. */
export interface SwapRound {
  frame: string;        // "I need ___."
  itemId?: string;      // the taught sentence this frame comes from (for practice history)
  cue: { emoji?: string; text: LocalizedText };   // what to say, as a picture + app-language hint
  /** Each value completes the frame (`fillFrame`); `meaning` glosses the COMPLETED sentence. */
  options: { slot: string; meaning: LocalizedText; correct: boolean }[];
}

/** Mini Map — hear a direction, act on it: tap the direction / spot on a 3×3 schematic. */
export interface MapCell {
  id: string;
  /** Optional canonical artwork, rendered without cropping. */
  image?: string;
  /** What part of the place this cell belongs to ('city-centre', 'outskirts', …): drawn as a shaded
   *  area, so a meaning like "in the city centre" is on the map, not inferred from a grid position. */
  zone?: string;
  row: 0 | 1 | 2;
  col: 0 | 1 | 2;
  emoji?: string;
  /** Non-linguistic floor/direction UI; never a target-language landmark label. */
  symbol?: `${number}` | '↕' | '↑';
  label?: string;       // a landmark name in the learning language
  tappable?: boolean;
}
export interface MiniMapRound {
  audio: SpokenLine;
  itemId?: string;
  cells: MapCell[];
  correct: string;      // id of the tappable cell
  /** The line the answer IS (when `audio` is the question): shown with its meaning, and said, after a pick. */
  reinforce?: SpokenLine;
}

/** One fact of a briefing card: what it is (label) and the learner's own value — "Purpose of visit → holiday". */
export interface BriefingFact { icon: string; label: LocalizedText; value: LocalizedText }

/** Match Pairs — connect each heard line to the learner's own answer. Both sides are existing
 *  sentences of the mission; the engine shuffles one side. */
export interface MatchPair {
  /** The line the learner HEARS (an expected-reply sentence of the mission). */
  promptItemId: string;
  /** The line the learner SAYS in reply. */
  answerItemId: string;
  /** What the answer tile says, when it wraps the sentence ("Yes, it's my first time here."). */
  answerText?: string;
  /** A language-neutral answer tile — a number or an icon ("🚪 204") — for matching what was said to
   *  what it means without any translation. The pair may then name the same sentence on both sides. */
  answerLabel?: string;
  /** A few app-language words shown beside `answerLabel`, where the icon alone could be misread
   *  (safety-critical meaning). The board then tests meaning, so the app language is the point. */
  answerGloss?: LocalizedText;
  /** A picture (public path) shown in place of the `answerLabel` icon — the same picture the mission
   *  uses for this meaning elsewhere. The icon stays as the tile's text form. Needs a label. */
  answerImage?: string;
}

/** Sentence Builder — rebuild a sentence the mission already taught from its chunks. The chunks are
 *  AUTHORED PER LANGUAGE, in the correct order; joined with spaces they are exactly the sentence. */
export interface BuilderRound {
  itemId: string;
  chunks: string[];
}

export type BootcampStep =
  | { kind: 'talk'; icon: string; image?: string; title: LocalizedText; body: LocalizedText[]; cta?: LocalizedText;
      /** A scenario BRIEFING: the facts the learner will give, as label → value pairs (app language).
       *  A briefing card stands alone — nothing else competes with it on screen. */
      facts?: BriefingFact[] }
  | { kind: 'tool'; itemId: string; index: number; total: number; label?: LocalizedText }
  // Vocabulary priming (Part 5): 3–6 essential building-block words shown BEFORE a longer sentence,
  // to cut cognitive overload. Optionally reveals how they combine into a canonical mission sentence
  // (`buildFromItemId`). Sentences stay the learning unit; words are preparation, not the destination.
  | { kind: 'prime'; label?: LocalizedText; intro?: LocalizedText; words: PrimeWord[]; buildFromItemId?: string;
      /** Step 0: open on a short invitation — start, or "I already know this — skip". */
      gate?: boolean;
      /** Pictures of whole SCENES (a desk, a map): drawn larger, so who / what / where reads without zooming. */
      bigPictures?: boolean;
      /** The pictures are WIDE panels (Mission 05): drawn full width, at their own shape, above the words. */
      widePictures?: boolean }
  | { kind: 'quiz'; itemId: string; wrongIds: [string, string] }
  | { kind: 'replies'; saidItemId: string; replyIds: string[] }   // expected-reply training
  | { kind: 'swipe'; itemIds: string[] }
  | { kind: 'dialogue'; dialogueId: string }
  // A fast, final challenge. `mode` says what is being tested (absent = the original behaviour):
  //  - 'recovery': the line is deliberately too hard; the winning move is a conversation-help tool.
  //  - 'speed':    the language is known; the challenge is catching it at speed. Never "use a tool".
  | { kind: 'ambush'; mode?: 'recovery' | 'speed'; npc: SpokenLine; correctItemId: string; wrongItemId: string }
  //  `challenge`: a final speed challenge — the same rounds, spoken fast (like the board and the map).
  // `transferOnly`: a transfer check (a Flex Round) — tested, never teaching, never a sentence of the course.
  | { kind: 'quickReply'; label?: LocalizedText; rounds: QuickReplyRound[]; challenge?: boolean; transferOnly?: boolean }
  /** `ordered`: the tiles are a scale (a size ladder) — shown in their own order, left to right, never shuffled. */
  | { kind: 'visualMatch'; label?: LocalizedText; tiles: MatchTile[]; rounds: VisualMatchRound[]; challenge?: boolean; quiet?: boolean; ordered?: boolean; transferOnly?: boolean }
  | { kind: 'swap'; label?: LocalizedText; rounds: SwapRound[]; transferOnly?: boolean }
  /** `base`: what is being made — an emoji, or an approved picture's public path ("images/…"). */
  | { kind: 'customize'; label?: LocalizedText; base: string; options: CustomizeOption[]; rounds: CustomizeRound[] }
  | { kind: 'miniMap'; presentation?: 'hotel-floor' | 'hotel-lobby' | 'shopping-store'; scene?: string; revealImage?: string; label?: LocalizedText; rounds: MiniMapRound[]; challenge?: boolean; quiet?: boolean }
  | { kind: 'matchPairs'; label?: LocalizedText; pairs: MatchPair[] }
  | { kind: 'sentenceBuilder'; label?: LocalizedText; rounds: BuilderRound[] }
  | { kind: 'receipt'; text: LocalizedText; image?: string }
  /** An ADAPTIVE checkpoint (`checkpoint.ts`): diagnostic → quick fix of only what was missed →
   *  one-take → final repair, as one step. Its state is saved by concept, outside the step. */
  | { kind: 'checkpoint'; plan: CheckpointPlan }
  /** Mission 24's CITY checkpoint (`cityCheckpoint.ts`): scan → quick fix of only the misses → the four
   *  scenes once → a transfer mix → a final fix of only what is unresolved → city ready, as one step. */
  | { kind: 'cityCheckpoint'; plan: CityPlan }
  /** Mission 28's NO SUBTITLES performance (`noSubtitles.ts`): three heard scenes → a quick mix → a confidence
   *  result, as one step. The other person is heard, never written (`plan.subtitles: false`); a miss is said again
   *  slowly, a second one opens a rescue transcript of that one line. Nothing in it is teaching. */
  | { kind: 'noSubtitles'; plan: NoSubtitlesPlan }
  /** Mission 29's DRESS REHEARSAL — one continuous evening on the same performance engine (`noSubtitles.ts`), with the
   *  line WRITTEN (`plan.subtitles: true`, never translated before the answer): four scenes → evening complete. Mission 30
   *  plays its complete day on it too (five scenes; `plan.handoff`: the day ends straight into the finale). */
  | { kind: 'rehearsal'; plan: NoSubtitlesPlan }
  | { kind: 'video'; mode: 'intro' | 'again' }   // plays the mission's video if one exists, else is skipped (intro = before, again = after)
  /** The end of a mission: records its completion. With a `finale` (Mission 30, the end of the Core 30 journey) it is
   *  the capstone screen — ✅ YOU'RE READY — instead of the usual victory screen. */
  | { kind: 'summary'; finale?: Finale };

/** The capstone's result (Mission 30): a headline, one line and the day's moments — no score, no percentage. */
export interface Finale { title: LocalizedText; body: LocalizedText; moments: { icon: string; label: LocalizedText }[] }

export interface BootcampDayContent {
  day: number;
  title: LocalizedText;
  items: BootcampItem[];
  dialogues: Record<string, BootcampDialogue>;
  steps: BootcampStep[];
}
