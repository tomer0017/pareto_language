# STATUS — READY build report

## 🔊 Speech: silent narration fixed (2026-12-27)

**Live, not yet confirmed on a real iPhone.** Since iOS 27, Silent Mode mutes the browser's speech engine while
videos still play. Narration now declares itself media playback (`shared/audio/audioSession.ts`), so it is heard
in Silent Mode as videos are, and can pause another app's music. iPhone and iPad only.

Six smaller defects found by the same audit are fixed too: a touch wrongly counted as the unlock, a Safari race
when one word interrupts another, robot voices winning, Zero Start losing its voice settings, a wrong Hebrew
locale (`he-HE`), and lines that never started being reported as finished.

## 🎬 Beginner Videos — infrastructure (2026-12-19)

Basic words now opens with **🎬 סרטוני מתחילים**: six playlists, and Play all.
There are no video files yet. Every playlist shows "בקרוב" until its MP4 is dropped into
`apps/web/public/videos/beginner/{en,es,fr}/` and the app is rebuilt.

- The build-time scan finds the files. Any unknown name fails the build.
- Watched progress is exposure only.
- See [BEGINNER_VIDEOS.md](./BEGINNER_VIDEOS.md).

## Mission 11 final artwork (2026-11-03)

The 11 shared semantic slots and 2 result props now use individual final JPEGs.
Approved EN/ES/FR content and all 32 interactions remain unchanged. Exact tip data
and choices remain application UI. See [visual production report](./MISSION11_VISUAL_REPORT.md)
and [asset manifest](./MISSION11_ASSET_MANIFEST.md) for provenance, QA and limitations.
A follow-up CSS correction keeps wide teaching images above their text on desktop;
no learning or architecture change was required.


## 📚 Start here — required reading for every sprint

Before touching this codebase, read the living docs **in this order**:

1. **[READY_MASTER_OVERVIEW.md](./READY_MASTER_OVERVIEW.md)** — the single source of truth for
   understanding READY: what it is, why it exists, how it's built, the rules, and current status.
2. **[READY_PROJECT_STRUCTURE.md](./READY_PROJECT_STRUCTURE.md)** — product rules + app/architecture detail.
3. **[BOOTCAMP_CONVERSATIONS.md](./BOOTCAMP_CONVERSATIONS.md)** — every Bootcamp mission's content
   (phrases, expected replies, recovery tools, cold opens, dialogues), for content review. Read
   this before touching any Bootcamp content.

**Before development:** read (1); if touching Bootcamp content, also read (2).
**After development:** update (1) if architecture/product rules/navigation/data-model/learning
philosophy/pipeline/language support/Bootcamp behavior changed; regenerate (2) with
`npm run gen:conversations` if Bootcamp content changed.


Date: 2026-07-04 · All four milestones (M0–M4) complete and committed. Full verification
loop (typecheck → lint → tests → build → smoke) green at every milestone.

## What's done

### Mission 09 — Shopping: the full learning flow, one shopping trip (2026-10-30)

The conversation is LOCKED (every line byte-identical in EN / ES / FR; the one tree change is that
"Great, I'll take it." now points at its own sentence `phrase.shop.great-take-it` — a test proves that
undoing it restores the pre-pass tree). ONE trip (`M09_SHOP`): a jacket, you took M, M is too small, she
brings L (one size up), it is 20% off, you buy it. The briefing says only that you walked into a clothes
shop and found something you like (CTA "התחל קניות"); no bigger size, sale, 20% or purchase. The
SHOPPING JOURNEY (`shoppingJourney`, `shoppingState`) shows STAGES, never answers — Browse · Try on ·
Size fixed · Sale understood · Buy — and first appears once trying on is done (its stage names would
otherwise spoil the briefing). Flow: briefing → Step 0 (size, fitting room) → browsing cards → "Can I try
this on?" (card, builder, initiative from the situation) → her answer → the fitting room on the STORE MAP
(zones: fitting room · till · racks · entrance) → "size M is too small" (app-language state) → "Do you have
a bigger size?" (card, builder, initiative) → her answer → L on the S · M · L · XL ladder · −20% among
−10% / −20% / −50% (no arithmetic) → "Great, I'll take it." (a decision) → the till on the map → by ear →
supported trip → conversation → no help → video (EN + FR; ES safely skipped) → final trip → 🛍️ PURCHASE
COMPLETE. The shopper produces only their four lines. 33 interactions. Retired: "Sorry, that's out of
stock.", the sale as its own sentence, "Anything else for you today?". Coverage: `mission09Coverage.ts`
(23 chunks), strict `learnedBefore(lang, 9)`. Note: "receipt" was verifiably taught in Mission 03, so the
audit's planted-word test uses an unknown word ("scarf"). Tests: `mission09.test.ts`. Visuals: emoji
placeholders — VISUAL PRODUCTION REQUIRED IN ASTRA PASS (`docs/MISSION09_ASSET_MANIFEST.md`).
Engine/UI (opt-in, nothing else affected): a board may be `ordered` (a scale — kept in its own order,
left to right, never shuffled; used only by the size ladder), and the journey string renders as a compact
grid of five stage cells (`splitJourney` beside `splitHotelStay`). Mobile QA (rendered screens, 360 / 390 /
430, EN / ES / FR): no overflow; the ladder reads S · M / L · XL; the journey fits in a 2-column grid.

### Mission 08 visual integration — validated; owner performs manual mobile QA (2026-10-29)

13 individual high-resolution JPEGs, two authored SVG teaching visuals and two M06 reuses fill
15 slots / 10 props. Numeric room/hour choices remain UI; floors use a vertical elevator panel,
directions use one neutral lobby with equal controls, and the progressive stay card uses a 2×2 grid.
61 dedicated M08 tests include render checks. All 2,318 tests and required verification checks pass; details are recorded in [the report](./MISSION08_VISUAL_REPORT.md).
Owner explicitly waived agent mobile QA and will inspect 360/390/430 EN/ES/FR manually.

### Mission 06 artwork integration — owner performs manual mobile QA (2026-10-27)

23 individually generated high-resolution images are integrated across cards, choice games, the
accommodation map, calendar and matching board. All 2,124 tests pass, including 58 Mission 06 tests;
typecheck, lint, build, smoke, parity and content validation pass. No learning content changed.
The owner waived agent mobile QA on 2026-10-27 and will perform it manually; production release is authorized.
See [production and validation report](./MISSION06_VISUAL_REPORT.md) and [asset provenance](./mission06-artwork.json).

### Mission 08 — Hotel Check-in: the full learning flow, the stay revealed (2026-10-29)

The conversation is LOCKED (dialogue tree byte-identical). The guest knows only the reservation
(under Cohen) and the passport (`M08_KNOWN_AT_START`); the STAY CARD (`stayCard`, `M08_STAY`) shows
Room ? · Floor ? · Breakfast ? · Elevator ? and fills only after the receptionist's lines are understood.
Flow: briefing → Step 0 (passport a REVIEW word — verified Mission 06 learning) → the desk (reservation
card, builder) → the passport (hand-off, "Here you go.") → her room line → 204 among 214 / 240 · floor 2
on an elevator panel (floors stacked as in the building) · take the key → card: Room 204 ✅ Floor 2 ✅ →
your own question (breakfast card, builder, initiative) → her answer → 7–10 among 7–9 / 8–10 · the
elevator on your RIGHT in the lobby from the guest's point of view (identical corridors) → card complete
→ "Enjoy your stay" → her line → your reply (2 genuine pairs) → by ear → supported check-in → the
conversation → no help → video (EN only today; ES / FR safely skipped) → final check-in → CHECK-IN
COMPLETE. 34 interactions. Retired: "Sign here, please." and "It's on the second floor." (not the
conversation's wording); the unused help sentences left the list. prime.test: a review word may be
justified by VERIFIED prior learning (`learnedBefore`) as well as by an earlier building block. Artwork:
integrated — see `docs/MISSION08_ASSET_MANIFEST.md` (owner performs manual mobile QA). Tests: `mission08.test.ts`.

### Mission 07 — the ride is revealed, not given away (2026-10-28)

The opening is a short briefing — you just got into a taxi; your goal is this address in the city
centre — and the dashboard starts with only the destination: the fare and the traffic are "?" until the
driver has said them (`rideDashboard`, `M07_KNOWN_AT_START`; `M07_RIDE` stays the simulation's truth).
Stage names are neutral ("Fare", not "~€15") in every heading; Step 0 no longer pre-teaches the fare
or the traffic. The supported ride is three steps whose headings reveal the ride as it happens. The
integration match is now DRIVER LINE → TRAVELLER'S REPLY (Where to? → To this address · the fast line →
Sorry, please speak slowly · the slow repeat → Okay, thank you · Is here okay? → Stop here, please. Keep
the change.), no icons. Recovery, pace, dialogue, rides and video unchanged. 37 interactions.

### Mission 06 — real-phone UX patch: language, not puzzles (2026-10-28)

From physical iPhone QA. Dialogue, sentences, traveller facts, interviews, video and the ENTRY APPROVED
ending unchanged (dialogue + sentences hash-identical). Fixed: (1) the opening card is now a mission
BRIEFING — your role, then label → value facts (talk `facts`), CTA "Start border control"; the
Foundation hint stays off that card; (2) duration is a choice of three stays on one calendar (one /
two / four weeks; `four-weeks.jpg` derived from the approved `two-weeks.jpg` by recolouring its two
blank rows) instead of four ✓ / ✕ week switches; (3) the city map has a real city-centre AREA
(`MapCell.zone`, `M06_PLACES`), the hotel in it is no longer the middle cell, and a wrong pick draws
the area out and says "At a hotel in the city centre."; (4) question matching pairs each officer
question with the traveller's ACTUAL answer sentence, its picture beside it (no icon-only answers);
(5) quiet feedback on every board and map (`quiet`: ✓ / ✕, the line and its meaning, one action) and
the answer's own line after each officer question (`reinforce`). 37 interactions.

### Mission 07 — Taxi / Uber: one ride, and a real recovery (2026-10-27)

The conversation is LOCKED (dialogue tree byte-identical, its `fast` / `slow` beats included — tested).
ONE ride (`M07_RIDE` in `practiceArrival.ts`: this address in the centre · about €15 · a lot of traffic ·
stop at the address · €20 paid, the €5 change kept), staged on a ride dashboard (`rideDashboard`):
destination (hand over the address, build it) → fare (build the question, the meter) → traffic (the
jammed road) → the driver's answer FAST → "Sorry, please speak slowly." (card, builder, the recovery
moment) → the same answer SLOWLY, understood (✓ €15 · ✓ traffic — "it worked") → arrival (stop at
your address on the street map) → payment (keep the change) → each driver line to its moment → the
driver by ear → the supported ride → the conversation → the ride with no help (fast → recovery →
slow kept) → the video → the final ride → RIDE COMPLETE. 37 interactions.

New data field: `SpokenLine.pace` ('fast' | 'slow') — how a line is said where that is the point.
`spokenRate()` turns it into the conversation's own rates (1.08 / 0.75) in Quick Reply, the boards and
the map; a recorded-audio resolver can use it to pick the normal or the slow take. Lines without it
behave as before (Missions 01–06 and 08–30 byte-identical — tested).

Mission 07's own learner sentences "Sorry, please speak slowly." / "Okay, thank you." were added (the
conversation's choices keep their shared recovery ids). Mission 07 teaches only its own ride: "First time
in the city?" (not in this conversation) is retired. Debt for Mission 29's own pass: its cold taxi scene
asks "¿Es su primera vez en la ciudad?", and Spanish "ciudad" is learned nowhere before it — tracked as
a named gap (`NOT_YET_TAUGHT` in `practiceMastery.test.ts`), to be taught or reviewed there before it is
tested. (English "city" and French "ville" are genuinely taught by Mission 06.)
Artwork: 20 slots + 8 props, all placeholders — **visual production required**: see
`docs/MISSION07_ASSET_MANIFEST.md`. Coverage: `mission07Coverage.ts`; tests: `mission07.test.ts`.

### Mission 06 — Airport & Border: the full learning flow, one traveller (2026-10-26)

The conversation is LOCKED (the dialogue tree, side-branches included, is byte-identical — tested). The
learner has ONE trip (`M06_PROFILE` in `practiceArrival.ts`: holiday · two weeks · a hotel in the city
centre · nothing to declare); the officer does not know it, and every game answers from it. The check
runs as a process: passport (hand it over) → purpose (holiday / work / study board) → duration (two
weeks on a month calendar — `customize`) → stay (the hotel in the centre on a city map — `miniMap`) →
declaration (the green channel), each cleared on the border checklist (`borderChecklist`); then each
question to its trip detail, the officer by ear, the supported interview (trip on screen), the
conversation, the interview with no help, the video, and the final check — five requirements from the
officer's real lines — ending ENTRY APPROVED. 37 interactions; no recovery phrase, quiz, ambush or swap;
wrong answers are the traveller's own lines or pictures never named. "Thank you", "welcome" and "enjoy
your stay" are verified prior learning (Missions 01–02) and reactivated; the strict audit runs against
`learnedBefore(lang, 6)`. Image slots: `M06_SLOTS` (15 final images) + `M06_PROPS` (eight final images, with equal-quality
artwork across each choice group — tested). "Passport, please." retired.
Coverage: `mission06Coverage.ts`; tests: `mission06.test.ts`.

Debt left for later passes (their content was not touched): Mission 08 primes "passport" as a new word
(Mission 06 now teaches it first — it should become a review word); Mission 21's swap offers "three
days / a week", which Mission 06 no longer practises ("week" is taught in Mission 06's Step 0, "three
days" is Mission 21's own); Mission 10's cold border asks "One week? Two weeks?" — "week" comes from
Mission 06's optional Step 0 only.

### Teach-before-test: SEEN BEFORE ≠ LEARNED BEFORE (2026-10-26)

The strict audits no longer treat every word of an earlier mission's sentences and conversations as
known. `priorLearning.ts` builds VERIFIED prior learning: the covered concepts of earlier missions plus
the words of their teaching encounters (meaning shown — never the conversation alone, a distractor or a
test). Missions 04 and 05 audit against it and pass unchanged; ~9–16 words per language that were only
ever seen (e.g. "likewise", "friend", Mission 02's tested-only "ten" / "fifteen") no longer count. The
in-order audit itself moved there too (`missionWalk`, `unpreparedWords`, `unpreparedChunks`) for
Mission 06+. No mission content changed (fingerprints pinned in `priorLearning.test.ts`).

### Mission 05 — Group 3 pictures: the map and the goodbye — 19 / 19 (2026-10-26)

Five approved wide scenes on the cards of their own lines: show-me-map (the traveller's request),
we-are-here (the "You are here" pin), station-right-there (the local points at the station),
cant-miss-it (the station presented, thumbs up), good-day (both wave) — 444×222 as supplied, JPEG
at full quality. Every Mission 05 slot now has its final picture and no card is emoji-only; the
nineteen files are distinct, Groups 1 and 2 are MD5-pinned, and request ≠ here ≠ there is a
regression test. Also shipped (owner's files, no code change): `videos/en/en_4.mp4`,
`videos/fr/fr_7.mp4`. The replay test's "mission with no English video" example moved from Mission 04
(which now has one) to Mission 05.

### Mission 05 — Group 2 pictures: the first five scenes (2026-10-26)

Five approved wide scenes of one continuous street scene (same traveller, same local) on the cards
of their own lines: ask-where-station, npc-gives-directions, is-it-far, five-minutes-walk,
next-to-bank (`public/images/mission05/`, 444×222 as supplied, JPEG at full quality — the encoder's
lower settings subsample colour and lost visible detail at this size). Shown with the existing
Mission 05 wide presentation. Group 1 is byte-identical (MD5-pinned in `mission05.test.ts`); the
Group 3 slots (show-me-map, we-are-here, station-right-there, cant-miss-it, good-day) stay placeholders.

### Mission 05 — Group 1 pictures: the nine building blocks (2026-10-26)

Nine approved panels (station, straight, left, corner, far, five minutes on foot, next to, bank, map)
cut from the original collage at native resolution (~597×251–307, no resampling, 1-px blended seam
trimmed on each gutter side) into `public/images/mission05/`, wired into `M05_SLOTS`, shared by EN /
ES / FR. The art is WIDE (~2:1), so Mission 05's card steps set `widePictures`: the picture takes its
own full-width row at its own shape, above the words (`.prime-img.is-wide`). No other mission sets it.
The map stays drawn (its station / bank keep the slots' emoji). Town, map rounds, sentences,
conversation and every step other than the pictures are hash-identical (`mission05.test.ts`).

### Mission 05 — Directions: the full learning flow, one town (2026-10-26)

The conversation is LOCKED (dialogue trees byte-identical, tested). The mission is rebuilt around ONE
canonical town (`M05_TOWN` in `practiceV1.ts`, 3×3: bank · ahead · café / station · corner · street
to the right / house · start · park) and ONE route (`M05_ROUTE`: straight to the corner, then left to
the station, which is next to the bank). Every map round is drawn from it by `town(you, taps)`.
Tappable places carry no word. "Right" is never taught: the street to the right is only an arrow.

The flow: Step 0 building blocks (station, straight, left, corner, far, five minutes on foot, next to,
bank; builds "Where is…?") → picture cards (the town / which way / is it far / on the map / the
goodbye), each followed by its map game (find the places → each instruction → the route → 5 vs 20
minutes on foot → next to the bank → here / there) → two builders (Where is the station? / Can you
show me on the map?) → listening drill → Quick Reply with only the traveller's own lines (excuse me,
where is, is it far, show me on the map; no recovery phrases) → listen & point → the whole way → the
conversation → no help → video → final map gate ending "You found the station". 37 interactions.

Image slots are ready (`M05_SLOTS`, 19 semantic slots, all placeholders for now: `image` unset). Items
for left/right/"How do I get to…" are retired (`retired.ts`). Coverage: `mission05Coverage.ts`, all 16
chunks COVERED in EN / ES / FR. Strict teach-before-test audit, the one-town / route / adjacency
checks and the M01–M04 hashes live in `mission05.test.ts`.

### Replay the mission video at any time (2026-10-26)
The overview's Watch step is tappable during a mission in progress (it was a shortcut only after
completion), and "continue" under the video resumes the EXACT saved step mid-mission (it used to
restart at the start of Learn). Watching is UI state only — it never completes, skips or resets a
step. Pure rules in `missionFlow.ts` (`missionJourney` step `open`, `afterWatching`,
`practiceReplay`), tested in `missionReplay.test.ts`; missions without a video show no video control.

### Mission 04 — Group 3 pictures: the friend's scene (2026-10-25)
Eight approved friend scenes in `apps/web/public/images/mission04/friend-*.jpg` (offer-coffee,
want-coffee, know-centre, walk-twenty, i-can-walk, dinner-seven, sorry-cant, no-problem; 556 KB; one
set for EN / ES / FR) on the friend's picture cards (each line its own scene; "Yes, I want a coffee",
"I can walk" and "Sorry, I can't" now show their scene instead of the engine picture), the reactions
board (fully visual again — no one-tile round) and the final gate (coffee accepted vs the refusal; the
walk vs the dinner). Question ≠ answer pictures are pinned by tests. No emoji tile is left on any
Mission 04 board. Groups 1 / 2 files byte-identical; dialogue, 41 interactions, coverage unchanged.

### Mission 04 — Group 2 pictures: the hotel-desk scenes (2026-10-25)
Eight approved desk scenes in `apps/web/public/images/mission04/desk-*.jpg` (need-anything, have-key,
wifi-password, wifi-here, have-map, map-yes, show-me, of-course; 380 KB; one set for EN / ES / FR) on
the desk's picture cards (each the scene of its own line; a "Yes." card added for the map exchange —
teaching only), the desk game's map tile and the reactions board. Scene cards are drawn at 100 px
(`prime.bigPictures`, Mission 04 only). The map one-tile workaround is gone: "Do you have a map?" is a
fair three-picture choice again. "No problem." (Group 3) has no picture yet, so its reaction round is
a one-tile teaching round instead of the emoji odd-one-out. Group 1, dialogue, 41 interactions and
coverage unchanged; no Group 3 picture. Continuity patch (same day): have-key, wifi-password,
have-map and map-yes were replaced in place so all eight desk scenes show the same traveller and receptionist.

### Mission 04 — Group 1 pictures: the five engines and the three flips (2026-10-25)
Eight approved pictures in `apps/web/public/images/mission04/` (want, need, have, dont-have, know,
dont-know, can, cant — JPEG q92, 314 px, 352 KB; one set for EN / ES / FR) replace the emoji wherever
a tile or card MEANS that engine: Step 0 (all 8), the learner-line teaching cards that are the engine
examples (8), "Which engine?" (5), Flip It (know ↔ don't know, can ↔ can't), the desk game and the
final gate (have ↔ don't have). Not used on questions, objects (coffee, towel, map), walk / dinner or
the reactions — those wait for Groups 2 / 3. The map round has no picture yet, so it is shown on its
own (a teaching round) rather than as the emoji odd-one-out beside two pictures. Dialogue, pacing (41)
and coverage unchanged.

### Mission 04 — Everyday Core: a pattern mission, taught before tested (2026-10-25)
Both locked scenes are byte-identical (EN/ES/FR); Missions 01–03 and 05–30 are byte-identical (the
older fingerprints were narrowed to 05+ and re-derived from the previous build).
- **Before:** 6 key-sentence screens in a row, Swap It with untaught words (water, help, phone), an
  invented speed line ("Before you go out… still in the room?"), no video; "Hi", "Sure", the wifi
  line, "It's here", "Of course", "twenty minutes", "dinner at seven" and "No problem" only in the
  conversation.
- **Now (26 steps, 41 quick interactions):** Step 0 (optional: want · need · have · know · can + the
  flips don't have · don't know · can't) → AT THE DESK: picture cards (what you hear / what you say)
  → have / don't have / do you have? → question ↔ answer → "what do you say here?" (map · show me) →
  WITH A FRIEND: picture cards ("the same engines — another situation"; the polite vs everyday form
  in one line) → which engine? → question ↔ answer → flip it (✓ / ✕) → how do they react? → build two
  frames → the sentence machine (same object, other engine; croissant from Mission 03; show / help)
  → both scenes → speed run → video (ES / FR) → what happened?
- "I want water." is now TAUGHT (Mission 17 counts on French "l’eau"); "Yes, I know." and "Can you
  help me?" stay taught — later checkpoints use them.
- `mission04Coverage.ts` (26 chunks) all COVERED; strict in-order audit (boards, matches, builders,
  the machine and Quick Replies are tests) clean in EN/ES/FR; transfer uses only words from this
  mission or Missions 01–03. Checked in headless Chrome at 390/360 px; not on a device.

### Mission 03 — real-device pass: teach before test, approved pictures (2026-10-23)
iPhone QA showed "appeared before the test" was not enough: symbols (✋, ➕❓, 🧾, 👋☀️, emoji milk/sugar)
did not teach their meanings, and €6.50 was guessed among six prices.
- **14 approved pictures** in `apps/web/public/images/mission03/` (JPEG q92, 314 px, 516 KB); card and
  cash reuse Mission 02's pictures. No emoji tile is left on any Mission 03 board.
- **Teaching first:** two picture-card steps — the barista's lines (what can I get you · anything else ·
  receipt · here you go) and your answers (medium · milk-no-sugar · croissant · that's all · card · yes),
  each a locked line with its picture and meaning, tap to hear.
- **Boards in pairs:** almost every scene contains an iced coffee, so each round shows the meaning
  beside its own contrast (iced/hot, M/L, croissant/muffin, anything else/that's all, card/cash,
  receipt/anything else) — the 3×3 board would have had several fair answers.
- **Price earned:** one tile (taught) → €6.50 / €16.50 → €6.50 / €6.05 / €16.50. Never six.
- Configurator: one round ("Sugar, no milk" removed), on the iced-coffee picture. Still 49 questions.
- **Stricter audit** (`mission03.test.ts`): boards with 2+ choices, the configurator, Q↔A matches and
  Quick Replies count as TESTS, never as teaching; every word and every chunk of a tested line must
  have been TAUGHT (meaning shown) earlier, and each learner line goes teach → recognise → retrieve →
  conversation.
- **"To go, please."** (and the never-used "Hot or iced?", "For here or to go?") retired to
  `retired.ts`; the Everyday Day checkpoint's wrong option is now "A croissant, please." (taught).
  Older fingerprints stay valid via `beforeCueFreeze`, which puts the old option back.

### Mission 03 — Coffee Shop, on the Mission 01/02 standard (2026-10-23)
The dialogue is LOCKED (byte-identical, pinned: `mission03.test.ts`); Missions 01, 02 and 04–30 are
byte-identical too (their fingerprints were narrowed to 04+ and re-derived from the previous build).
- **Before:** 16 steps, no video and no final check; "Good morning", "What can I get you?", "Sure",
  "Great choice", "That'll be six fifty" and "Here you go — enjoy your day" were met only in the
  conversation; the Quick Reply opened on an off-script "For here or to go?" answered with an
  untaught "To go, please."; the final challenge was an off-script ambush ("out of croissants — a
  muffin?") whose answer was a recovery phrase.
- **Now (26 steps, 49 quick questions):** intro → **Step 0** (optional: iced coffee, medium, large,
  milk, sugar, with, without, receipt) → 3 key sentences → the barista's follow-ups as heard (the
  real lines) → **the order board** (☕🧊 vs ☕🔥, M vs a larger L, 🥐 vs 🧁, ➕❓ vs ✋, 🧾) → **the milk &
  sugar configurator** (new `customize` step: ✓ / ✕, then the pattern swapped) → the barista's words ↔
  meaning → ordering pairs → builder (2) → **six fifty by ear** (€6.50 vs €6.05 / €16.50 / €60.50) →
  finishing & paying pairs → Quick Reply ×4 (real lines only) → **your order at a glance** → the
  conversation → review → **the barista speed run** (all 7 questions, in order) → **video again →
  "what did you order?" + "how did you pay?"** (5 + 4 taps).
- Every `reply.coffee.*` sentence is now exactly a barista line of the video; three short
  comprehension-only sentences joined (`good-morning`, `sure`, `great-choice`). "To go, please."
  is no longer asked for (a review card only — a later checkpoint offers it as a wrong option).
- Coverage: `mission03Coverage.ts` (24 chunks) — all COVERED in EN/ES/FR; the in-order "nothing
  unexplained" audit is clean. Checked in headless Chrome at 390/360 px. Not done: device QA.

### Mission 02 — Numbers & Money, on the Mission 01 standard (2026-10-12)
The dialogue is LOCKED (byte-identical, pinned); Mission 01 is byte-identical too.
- **Before:** the vendor's opening pitch, the whole offer line ("Five euros a box, or two for
  eight!"), "Perfect" and the closing thanks were heard only in the conversation; "How much is it?"
  and "One box, please" were never retrieved outside it; nothing showed that two boxes cost €8 in total.
- **Now:** intro → **Step 0** (an optional, skippable building-blocks step: how much, 1 · 2 · 5 · 8,
  box, cash, card — `prime.gate`) → 4 key sentences → listening (price, offer, "perfect", cash or
  card, the goodbye) → prices by ear → **the stall board** (🍓 = €5, 🍓🍓 = €8, with "= €16" as the
  wrong reading) → the vendor's words ↔ meaning → what follows what → builder (the two orders) →
  Quick Reply ×4 → the conversation → review → the vendor's three lines at speed → one fast price →
  **video again → "what happened at the stall?"** (five taps, the offer as one tile).
- Five comprehension-only sentences per language (`reply.money.fresh-strawberries / best-market /
  offer / perfect / enjoy-strawberries`). Removed: the "change" quiz, the fifteen-fifty round of the
  price board, the "too expensive" builder round, ten and French 70/80 from the building blocks.
- **Rule (all missions):** no Quick Reply prompt is invented to force a recovery phrase; recovery
  stays where it has a reason (here: inside the conversation, on the fast offer). Tested.
- **Nothing unexplained (cleanup, same day):** an in-order audit (`mission02.test.ts`) walks the
  mission and fails if any line that TESTS uses a word not yet met with its meaning. It found three:
  the fast €15.50 line ("altogether / alright" — now just "That's fifteen fifty."), "fifty" in a
  Quick Reply prompt (now taught first on the price board as "Fifteen fifty.") and "In cash." offered
  as an answer before it was introduced (now a stall-board round first). The dialogue is untouched.
- **Picture stall board (2026-10-14):** the stall board is now nine approved illustrations
  (`apps/web/public/images/mission02/*.jpg`, one shared set for EN/ES/FR) on a full 3×3 grid, no
  emoji. Nine rounds in purchase order: fresh strawberries → how much → €5 a box → two for €8 → one
  box → cash or card → by card → in cash (off-script) → thank you / enjoy. The "two = €16" misreading
  lives on the after-video offer tiles only. `MatchTile.image` / `alt` are now rendered by Visual
  Match. Mission total 41 → 44 questions. Checked in headless Chrome at 390/360 px, not on a device.
- **Picture gate (same day):** the after-video gate uses the same approved pictures (strawberries,
  one box, card, cash, cash-or-card, enjoy). The offer tile is two-for-eight.jpg + "1 box = €5 /
  2 = €8 total"; the two wrong readings (€16 / swapped) have no picture and are plain text in the
  same form. 📦📦 ×2 is gone (no picture); the two-box offer picture still traps "one box". No emoji left.
- **Offer gate, final (same day):** the two wrong offer readings now have approved pictures too
  (`offer-two-for-sixteen.jpg`, `offer-prices-swapped.jpg`), so all three offer tiles are picture +
  short label in the same form — no picture-vs-text shortcut to the right answer.
- **One picture = one meaning (same day):** new approved pictures for "fresh strawberries"
  (`fresh-strawberries-v2.jpg`), "best in the market" (`best-in-market.jpg`, the #1 medal) and the
  closing wish (`enjoy-strawberries.jpg`, eating one); the two superseded files are removed. The
  vendor's-words match now shows the same pictures (`MatchPair.answerImage`; 👌 "perfect" has none).
  A test fails if any picture stands for two meanings anywhere in the mission. Open risk: the plain
  fresh crate and the one-box crate (green check) are still alike.
- Coverage is machine-checked: `mission02Coverage.ts` (14 chunks) + `mission02.test.ts`, on the
  Mission 01 counting rule. Earlier fingerprints now pin Missions 03–N. Not done: device QA.

### Mission 01 — the gold-standard pedagogical pass (2026-10-07)
The dialogue is LOCKED (byte-identical, pinned); only the journey around it changed.
- **Before:** "Hi / Welcome", "wonderful" and "Have a great day" were heard only in the conversation
  and the video; "Nice to meet you" was taught only as something to SAY; the name question was not
  in Quick Reply; the three answers were never built or retrieved at speed; nothing checked
  comprehension after the final video.
- **Now:** building blocks (7, incl. hi / welcome / yes) → 4 key sentences → listening: the questions
  → question ↔ answer match → listening: the warm words → their meaning match → sentence builder (the
  three answers) → Quick Reply ×3 → the conversation → 10-card review → speed round of the host's own
  three lines → the recovery line → **video again → a 4-question check of what the host says**.
- Four comprehension-only sentences were added per language (`reply.social.hello / welcome /
  wonderful / great-day`). Polite forms are taught as heard; no informal variants, no grammar talk.
- **Coverage is machine-checked:** `mission01Coverage.ts` lists the 14 meaningful chunks and counts
  each one's encounters from the runtime steps; `mission01.test.ts` fails if any chunk is left to the
  conversation alone (≥3 encounters, ≥2 kinds, meaning shown; host lines heard-and-understood;
  learner lines retrieved, ≥5). This is the prototype for auditing Missions 02–30.
- Earlier fingerprints now pin Missions 02–N. Not done: browser / device QA.

### Real-device QA fixes — stable tiles, progress per language, 9:16 video, whole hero, first-run languages (2026-10-06)
- **Foundations tiles no longer move:** the "unseen first" ordering re-sorted the grid on every tap
  (marking a word seen changed the sort key). The order is now the category's own and nothing
  reorders it (`tileOrder` is an identity copy; no shuffle).
- **Progress is per learning language.** Audit: missions (`ready.bootcamp.v2.<lang>`), companion and
  zero-start were already keyed by language; the Foundation `viewed` / `dismissed` sets and the
  reading progress were global. Both now live under `byLang` (`ready.foundation.v2`;
  `ready.reading.v1` keeps its key with a `byLang` field) and follow `learningLang` through one
  store subscription. Migration: old unscoped data is assigned ONCE to the language that was active
  when it was saved (`ready.lang`, else English) and the legacy keys removed — never copied to other
  languages. Shared, by design: theme, app language, speech rate, playback preferences, listen mode,
  reading mode / voice order.
- **9:16 video:** the frame is a portrait 9:16 box, as wide as the column but never taller than the
  viewport minus the heading and the Continue zone; the clip is `object-fit: contain` — the whole
  frame and burned-in subtitles are always visible.
- **First-run hero:** the classroom (851×968) is shown whole (own-ratio box, `contain`, 14px overlap).
- **First-run languages:** the welcome drew Spanish and French as plain cards marked READY. Every
  picker now uses one model (`languageBadge` / `isSelectableLanguage` in `languages.ts`): en / es / fr
  selectable on the very first run, it / ar coming soon and disabled.
- Tests: `languageProgress.test.ts`, `firstRun.test.ts`. Not done: browser / device QA.

### Mobile UX pass — Listen module, story player, visual Foundations (2026-10-06)
- **Listen:** the tabs and what they switch are now ONE card (`listen-module`: tabs as header, a
  `tabpanel` body that fades in on switch; inner cards flat). The story card moved into the Stories
  tab. Nothing audible changed.
- **Story reader:** the bottom controls were stacking vertically (two same-specificity rules; the
  later `flex-direction: column` won), which pushed the player low and tall. The player is now a solid
  card that names the story it plays (cover thumbnail, title, line i/n) over one row of controls, and
  carries previous / next story arrows; the cover has the same arrows (`adjacentStories`, pure).
- **Foundations:** the sheet is a visual, tappable area. Categories are 3-up tiles in two groups —
  "The world around you" (colours, animals, fruits & vegetables, food & drink, home & furniture,
  nature & garden, sports, transport, body, clothing, weather, places — 11 new, all slices of the
  existing Core packs via `taxonomy.ts`, every word in exactly one topic) and the building blocks.
  Words are 3-up tiles: tap = hear it (+ counts as seen), ⓘ = the word page; colour tiles are painted
  in their colour (`foundationTiles.ts`, by concept id); order is a seeded per-visit shuffle with
  unseen words first. In-mission nudges stay limited to the building blocks.
- Not done: browser / device QA. Limitation: world-topic words have no authored FR/ES example
  sentence yet (the page shows the meaning; it never falls back to English).

### Free learning restored — one obvious door to every self-directed tool (2026-10-05)
- **Root cause (from git):** the 29-mission refactor (`752463f`) turned Home into a coach and moved
  every self-directed tool under Learn → "More practice" → the Core library's inner menus; the
  Foundation button and its one-time introduction were deleted. Nothing was removed from the code —
  the swipe word cards (`SwipeRecall`), sentence cards (`SentenceFlashcards`), both players
  (`ListenPanel`, Listen's playlists), Stories and the Foundation sheet all still worked, three or
  four taps deep.
- **Two learning modes, both on Home:** the Journey ("your next step") and a full-width card
  "למידה באופן חופשי" → `features/free/FreeLearning.tsx` (view `free`, under the Home tab): seven
  cards — word cards, sentence cards, word player, sentence player, stories, dialogues, foundations —
  each opening the EXISTING surface through a one-shot intent (`coreIntent`, `listenIntent` in the
  app store). Core's Back returns to the hub when opened from it.
- **Listen** lost only its duplicate "sentence library" row; everything audible stays.
- **Foundations:** the Journey's one entry is now a card at the top of Phase 1, before Mission 01
  ("יסודות בשפה"; the phase heading above it is a section title, not a control); the duplicate row
  under More practice is gone. The one-time introduction is
  back on the Journey (`FoundationOnboarding`, per-language `ready.foundation.onboarded.*`), with
  "Open Foundations" / "Later"; the sheet stays reachable from the Journey and the hub.
- **Mascot:** a mission introduction now greets (`hello`); the pom-poms (`cheer`) were its default.
- Tests: `features/free/freeLearning.test.ts`. Not done: browser / device QA.

### Mission videos are auto-discovered by language and number (2026-10-05)
- **Convention:** `apps/web/public/videos/{language}/{language}_{displayedMissionNumber}.mp4` — the language being
  learned and the mission number the learner sees, no zero padding (M04 Spanish = `videos/es/es_4.mp4`).
- **Build-time manifest:** `apps/web/videoManifest.ts` scans the three folders on every dev start,
  build and test run (Vite plugin, module `virtual:ready-video-manifest`; nothing generated is
  committed). A malformed name fails the build with the convention spelled out.
- **One resolver:** `features/videos/missionVideo.ts`. The hub, the in-lesson "watch the full
  conversation" button, the video steps, the victory screen and the Videos screen all ask it. No
  file → no video UI; Mission 1's video steps are skipped.
- **Mission content no longer names videos** (`introVideo` is gone). The 15 older files were renamed
  from registry-key names to displayed numbers, byte-for-byte unchanged; 7 Spanish videos joined.
- **To add a video:** put the MP4 at its path, commit, push, `npm run deploy`. Nothing else.
- Tests: `features/videos/missionVideo.test.ts`. Not done: browser / device QA.

### Production freeze for video — scene transitions are cues (2026-10-05)
- Seven lines carried a time / place jump inside the spoken text ("…Later…", "…At the checkout…"),
  so text-to-speech read the label aloud. Each is now a `cue` on the line — shown in the app
  language, never spoken (Missions 14, 17, 18 ×2, 22, 29, 30; Mission 28 already had one). In
  Mission 22 the label sat mid-line, so that line is now two beats of the same speaker (`after`).
  No spoken word was changed. The speed chains of 14 and 17 quote the same lines without the label.
- The earlier byte-for-byte fingerprints of Missions 01–24 still pass: `cueFreeze.ts` (test support)
  puts the labels back before hashing, proving nothing else moved.
- **Video production docs** are generated: `npm run export:video-docs` writes
  `docs/CORE30_FINAL_DIALOGUES_EN_ES_FR_HE.md` (master script) and
  `docs/CORE30_FINAL_VIDEO_ACTION_MAP.md` (the one canonical action map, with a dialogue hash per
  mission × language to detect stale videos). The 2026-10-04 map is archived as superseded.

### Final Core practice pass — Missions 25–30, Mastery (2026-10-04)
Scope: Missions 25–30 only. Missions 01–24 are fingerprinted byte-for-byte; the conversations and
sentences of 25–27, mission order, the Companion and progression are unchanged.
- **Scaffolding decreases.** 25–27 still teach (key sentences, one drill of each question, then
  answering in context); 28–30 teach nothing — no key sentences, quiz, review or translation before
  the answer. Difficulty is speed and recombination: a per-language guard proves every word of 28 /
  29 / 30 was met in Missions 01–27 / 01–28 / 01–29.
- **25 Lost / Stolen / Police:** situation match (words beside the icon), the report Quick Reply ×5,
  Swap It "I can't find ___ / I lost ___" ×3, the two scenes, review 16 → 8, a speed chain of the
  scenes' own lines ×4, and one fast double question where asking for it slowly is the answer. The
  quiz and the old cold open are gone: "Where did it happen?" is drilled once, then only answered.
- **26 Pharmacy** (`practiceMastery.ts`, one flow for three languages): symptom match ×4, the counter
  Quick Reply ×4, instruction match ×3, review 15 → 8, a chain ×3, then the instruction said fast —
  "thank you" is the miss, "slowly" is the answer. No dose, duration or remedy is invented; the old
  cold open ("if it doesn't improve in three days…") is gone. Language practice, not medical advice.
- **27 Emergency:** the dispatcher's four questions, a service choice (injury → ambulance, danger or
  crime → police), review 15 → 6, the whole call at speed ×5. No quiz, no cold open, no emergency
  number, no promise that help arrives.
- **28 No Subtitles:** a new `audioOnly` dialogue flag — the other speaker's line is not written and
  not translated before the answer (the bubble is a replay button). 12 real decisions in 3 scenes,
  Recovery on 2 lines. Before this pass the mission showed both the text and its translation.
- **29 Dress Rehearsal:** now one multilingual spec (`DRESS_REHEARSAL` in `core/checkpoints.ts`; the
  three hand-written `day28.ts` files are deleted). 13 real decisions, a Recovery budget of 2 that
  actually repeats the line, one disruption (the wrong dish), one faster moment (the bill).
- **30 A Complete Day Abroad Alone:** 21 real decisions + a goodnight across five scenes, 3 Recovery
  moments, one real problem at the meal, no manufactured police / medical / emergency incident. The
  final card lists what was demonstrated and does not claim fluency.
- **Left the Core:** three Extended-only sentences Mission 29 borrowed (`phrase.rest.table-for-two`,
  `phrase.rest.bill-please`, `phrase.pay.by-card`) — replaced by the Core sentences. They stay
  defined in the Extended files, are not active Core sentences and are not in `retired.ts`. Each is a
  legacy alias of the Core sentence now said at that turn (`rest.table-two`, `rest.the-bill`,
  `money.by-card`), so practice stored under the old ids still counts.
- **Mission 28's "Later…"** is a scene transition (`cue`): shown in the app language, never spoken.
- **Tests:** `practiceMastery.test.ts` (69). **Not done:** manual browser / device QA.

### Practice depth — Missions 19–24, City & Conversation (2026-10-04)
Scope: Practice of Missions 19–24 only. Missions 01–18 and 25–30, the dialogues of 19–23, mission
order, the Companion and progression are fingerprinted or untouched. Nothing was retired.
- **Where it lives:** Mission 19 takes its flow from the new `practiceCity.ts`; Missions 20–23 are
  specs — their `teach` blocks in `core/*.ts`.
- **Every teaching mission** ends on a chain at natural speed built only from its own conversation's
  lines, has a 12-card review, and no meaning quiz: each line that used to be re-tested is drilled
  once and then answered.
- **19 Transport:** station board by ear (platform / stops / minutes), station Quick Reply ×6, Swap
  It ticket to centre / museum / airport, ticket → platform → stop at speed, and a fast correction
  made only of known words where asking again is the answer. One sentence id was added —
  `phrase.trans.single` ("Single, please."), the conversation's own answer, which had no id.
  Spanish already said "billete"; there was no "boleto".
- **20 Past:** answering about yesterday ×6, Swap It place / bed / verdict ×5, builder ×2, the story
  at speed ×6; the ask-back is retrieved four ways.
- **21 Future:** plans Quick Reply ×6, Swap It duration (the three lengths of stay from Mission 06)
  and destination, builder ×2, the itinerary at speed ×5.
- **22 Fixing Problems:** line ↔ situation Match (written out), a restaurant chain ×5 and a hotel
  chain ×5 (asking to slow down accepted on the fast line), Swap It "There's a problem with ___",
  builder ×2, both problems at speed ×6; review 19 → 12.
- **23 Opinions:** opinion chat ×6, reactions ×3, Swap It "I think it's ___" ×3, opinion + reason
  builder, the conversation at speed ×6. "Because…" is only ever retrieved as the answer to "Why?".
- **24 Checkpoint:** four cold scenes (station, a local, the wrong dish, a traveler) with 16 real
  decisions — several with the same idea in the wrong time as the distractor — 3 recovery offers,
  one speed-listening moment, zero vocabulary not met in Missions 01–23 (tested per language).
  **Mission 24's scenes changed**, as the earlier checkpoints' did.
- **Final micro-pass:** Mission 19's intro no longer promises announcements (it now names the
  numbers by ear and the one fast correction). Mission 22 lost its sentence builder and its speed
  chain went from 6 to 4 decisions (dish, bill, room, fix) — 26 → 22 active retrieval, both domains
  and all four problem types kept. Mission 24's "You should take the boat tour." is kept: Mission 11
  drills and answers "You should try…" in all three languages, so it is recombination, not new language.
- **Tests:** `practiceCity.test.ts` (69).
- **Not done:** manual browser / device QA.

### Practice depth — Missions 11–18, Everyday Life (2026-10-04)
Scope: Practice of Missions 11–18 only. Missions 01–10 and 19–30, the dialogues and sentences of
11–17, mission order, the Companion and progression are fingerprinted or untouched.
- **Where it lives:** Missions 11, 12, 13, 16 are specs — their `teach` blocks in `core/*.ts`;
  Missions 14, 15, 17 take their flow from the new `practiceEveryday.ts` (once for EN / FR / ES).
- **Every teaching mission** now ends on a chain at natural speed built only from its own
  conversation's lines (tested: no new word), has a selective review (11–12 cards) and 15–17 active
  retrieval moments (was 1–5). All redundant meaning quizzes and the old un-labelled cold opens with
  untaught words are gone.
- **11 Small Talk:** chat Quick Reply ×6, "How about you?" retrieved 3×, the recommendation request
  chosen / built / at speed. **12 Time & Plans:** time board by ear ×4, plan Quick Reply ×5, Swap It
  today / tonight / tomorrow, builder "Let's meet here at seven."
- **13 Home:** Swap It "I'm going…" (each language's own verbs), builder ×2, home Quick Reply ×5,
  "I'm tired." in context. **16 Hobbies:** Swap It like / love / don't like, builder "usually",
  chat Quick Reply ×6 ending on the ask-back.
- **14 Restaurant:** the listening drill now matches the dialogue ("How was everything?" and the
  dessert offer are no longer drilled); Restaurant Rush ×6 incl. "Anything else?" → "That's all,
  thanks." and "Is everything okay?"; Swap It chicken / pasta; review 21 → 12.
- **15 Allergies:** both duplicate quizzes removed; icon Match for checking / can-make-without /
  contains nuts (no "safe" label); safety Quick Reply ×5 where asking again is accepted on a warning;
  the recovery challenge is kept and labelled. "Good option for you" is no longer drilled.
- **17 Supermarket:** "weigh it first" removed from drill, quiz, review, the intro card and the proof
  card; aisle + side board by ear ×3; Swap It milk / bread / water; shelf-to-checkout Quick Reply ×5.
- **18 Checkpoint:** four cold scenes (coffee, a friend, the supermarket — replacing the clothes
  shop — and dinner) with 15 real decisions, 3 recovery offers, one speed-listening moment, no
  translation before answering, zero vocabulary not met in Missions 01–17 (tested per language).
  **Mission 18's scenes changed**, as Mission 10's did.
- **Model:** `TeachSpec.finale` lets a spec mission end on practice steps instead of (or before) a
  cold open. No new engine.
- **Final cleanup:** five sentences retired from their missions and moved to the archive
  `features/bootcamp/retired.ts` (EN / FR / ES, ids and wording kept, registered nowhere): M14 "The
  menu, please.", "How was everything?", "Would you like dessert?"; M15 "This one is a good option
  for you."; M17 "You need to weigh it first." They no longer appear in the sentence library (Core),
  Listen, review or any mission. M15's match tiles now say checking / can make it without / contains
  nuts in words beside the icon. M17's intro promises find → aisle and side → checkout → bag. M14's
  word intro keeps "menu" (the waiter says "Here are your menus."); the French word is now "menu".
- **Mission 08 follow-up:** "For two nights." and "What's the wifi password?" were retired the same
  way (out of Mission 08's sentence list, into `retired.ts`); a fingerprint proves nothing else in
  Missions 01–18 changed.
- **Tests:** `practiceEveryday.test.ts` (71).
- **Not done:** manual browser / device QA.

### Practice depth — Missions 06–10, the Arrival phase (2026-10-04)
Scope: Practice of Missions 06–10 only. Missions 01–05 and 11–30, the dialogues / sentences / intro
cards of 06–09, mission order, the Companion and progression are fingerprinted or untouched.
- **Shared flow:** `practiceArrival.ts` defines everything after the intro card (and word intro) of
  Missions 06–09 once for EN / FR / ES; the 12 mission files keep sentences, dialogue, intro, video.
- **06 Border:** both meaning quizzes removed; "Nothing to declare." is now a key sentence; Quick
  Reply ×4 (purpose / how long / where / customs); Swap It "For ___" ×3; final = Border Rush, a
  speed Quick Reply made of the officer's own lines. The untaught "return ticket" cold open is gone.
- **07 Taxi:** quiz removed; fare board by ear (taught numbers only); Taxi Rush ×5 incl. the fast
  fare line where "Please speak slowly." is accepted; final = the ride at speed (driver's own lines).
- **08 Hotel:** "For two nights." and the wifi password are gone from the mission — not taught,
  reviewed or offered (the wifi option and its reply were removed from the dialogue; both sentence
  ids still exist for history / Extended); "night" left the word intro; Hotel Match (sentence ↔ number/icon),
  room number by ear ×2, front-desk Quick Reply ×4; final = a real recovery challenge.
- **09 Shopping:** Shop Rush ×4, size Swap It ×2 (EN bigger / smaller · FR plus grande / plus petite · ES más grande / más pequeña), out-of-stock stays receptive
  (one listening quiz); final = a real recovery challenge.
- **10 Checkpoint:** three cold scenes with 11 real decisions (the right line + a line from another
  moment, 3 with a conversation-help tool), no translation before answering, one speed-listening
  moment, zero vocabulary not met in Missions 01–09 (tested per language), no one-button screens.
  A miss gets its own slow re-ask and the same decision again. **Mission 10's scenes changed** — the
  one deliberate exception to "dialogues unchanged", required by the checkpoint brief.
- **Small model additions (no new engine):** `quickReply.challenge`, `MatchPair.answerLabel`,
  `BootcampDialogue.cold`, `YouLine.wrong` in `author.ts`.
- **Review** of 06–09 is now selective (11–12 lines) instead of every sentence.
- **Tests:** `practiceArrival.test.ts` (51). 1360 tests in all.
- **Not done:** manual browser / device QA.

### Companion artwork, expressions and entry screen (2026-10-04)
Presentation only — no curriculum, dialogue, scoring or progression change.
- **Final character art:** 48 isolated transparent renders (6 stages × 8 poses) replace the scenery
  crops. `companionAssets.ts` maps stage + pose → file; `companionMood.ts` maps each moment to a pose
  (hello / winner / celebrate / learning / sad / crown / cheer / idle). Table in `COMPANION_SYSTEM.md` §8.
- **Only its own artwork:** the emoji prop beside the character and the generated bubble / sparkle
  effects are gone.
- **Entry screen:** classroom hero, READY, a warm line, the app-language choice (live switch) and
  Continue; then the buddy waves hello on the welcome screen.
- **Where poses appear:** Route (hello), Home (cheer), mission intro (cheer), game instructions
  (learning), right answer (winner), wrong answer (sad + supportive line), recovery tool and proof
  cards (crown), mission complete and the change (celebrate).
- **Offline / spoilers:** companion art is outside the precache; only the reached stage is fetched
  and warmed.
- **Not done:** manual browser / device QA.

### Companion & learning experience redesign (2026-10-04)
A presentation / emotional-design pass after mobile QA. No curriculum, dialogue, scoring or
progression change (Missions 06–30 fingerprint, dialogue sync and practice-audit sync are green).
- **The evolution is hidden.** Removed from every screen: stage names, "Stage X of 6", the progress
  bar, the six-stage track, next-stage name / silhouette / percentage, "Level up!", "X became Y".
  The character is only "your buddy". Product rule + test in `COMPANION_SYSTEM.md`.
- **A character, not an avatar.** `CompanionFigure`: no circle or frame; moods (`companionMood.ts`)
  pick pose, motion and a small effect; the asset table supports per-pose art with fallback.
- **Where it lives:** Home (peeks over the next step), Route (floats beside the path with one
  contextual line), mission intro (introduces the mission, looking at its icon), first appearance
  of a game, beside Quick Reply and the Mini Map, answer cards, mission complete (replaces 🎉), and
  the change itself ("Wait… something changed!").
- **Practice no longer shares one white card.** Each engine has its own open canvas: Quick Reply and
  dialogues are conversations (other speaker + bubble, reply bubbles; `ConvoScene.tsx`, `npcCast.ts`);
  the price board and the map lead with an audio bubble; Swap It is a sentence with a socket and
  pieces; Match Pairs tiles lock with a pulse; Sentence Builder pieces drop onto a rail.
- **Sound:** READY's own soft cues for a placed piece, a match, a finished sentence / mission and the
  change; a Sounds on/off setting in Profile (speech unaffected).
- **Video:** the clip paints its own first frame as poster; until then a READY poster (mission icon
  + title) — never an empty rectangle. No card around it.
- **Onboarding:** the app starts in the device language before one is chosen, and the language
  question is asked in both languages.
- **Tests:** 1304. New `experience.test.ts`; `companion.test.ts` inverted where it used to assert
  stage labels, plus mood / pose / same-character / no-spoiler coverage.
- **Not done:** manual browser / device QA (no browser tooling in the build environment); final
  transparent artwork, per-pose and per-mission art, NPC illustrations (the structure is ready).

### Practice V1.1 + Companion inside the learning flow (2026-10-04)
Scope: two more games in Missions 01–03, and the companion present inside missions. Missions 06–30
content is fingerprinted by test and unchanged; no dialogue changed; companion progression unchanged.
- **Match Pairs** (`matchPairs`): 2–4 question ↔ answer pairs on one screen, tap one then its partner
  (either side first). A right pair locks under a shared number and is spoken; a wrong one shakes and
  lets go — no lives. No translation before answering. Records `simulator` pass/fail on the answer.
- **Sentence Builder** (`sentenceBuilder`): rebuild a taught sentence from 3–6 **authored** chunks per
  language (validated to spell the sentence exactly — nothing is generated). Tap to place, tap to take
  back, Check when all are used. A miss shows nothing; a hint after one miss, reveal after two.
- **Placement:** 01 — one Match Pairs board (name / from / first time) after the listening drill;
  Quick Reply trimmed 3 → 2 rounds (the name round moved to the board). 02 — one builder round
  ("too expensive"). 03 — two builder rounds (iced coffee; milk, no sugar). 04, 05 — unchanged.
- **Companion in missions:** one app-language line on the mission's existing intro card (30 lines,
  `companionCoach.ts`, keyed by mission id — mission content untouched); one instruction the first
  time each game appears in a mission; small reactions on answer cards (avatar-only pop when right,
  encouragement when wrong, applause when a conversation-help tool was the winning move). Stages 1–3
  show the line as a caption beside the character; from Stage 4 it is the character's own bubble.
  Never target-language text. Practice answers award no growth; thresholds and points are unchanged.
- **Direction:** every target-language board / tile / answer line is `direction: ltr` +
  `unicode-bidi: isolate` under the Hebrew UI; tested by rendering under a Hebrew UI.
- **Tests:** `practiceV11.test.ts` (rules, authored content, placement, rendered markup) and new
  companion cases in `companion.test.ts`. 1282 tests.
- **Not done:** manual browser / device QA (no browser tooling in the build environment).

### Language Companion V1 — fish → parrot, per language (2026-10-04)
Source of truth: **[COMPANION_SYSTEM.md](./COMPANION_SYSTEM.md)**. Isolated feature `features/companion/`.
- **Six stages** (Scared Fish → Focused Fish → Parrotfish → Young Parrot → Talking Parrot → Chatterbox),
  one companion per learning language.
- **Progression is separate from Trip Readiness:** cumulative growth points from keyed events, stage =
  highest ever reached (stored, monotonic), no denominator. Thresholds 0 / 20 / 70 / 150 / 300 / 600;
  the whole Core is 340 points, so Stage 6 is not reachable until another growth source is connected.
- **Surfaces:** Path card, companion page, mission-complete reaction, full-screen evolution (once per
  stage), reusable `CompanionReaction`. Not inserted into Practice questions.
- **Never spoils:** target-language lines come only from completed missions of that language.
- **Persistence:** `ready.companion.v1`; first record per language is derived from mission history and
  marked as seen (no replay). The store listens to mission completions — mission code does not call it.
- **Art:** (superseded — see the artwork entry above) originally crops of the concept sheet.
  Motion is CSS on still images; `prefers-reduced-motion` switches it off.
- **Hooks:** `appStore` (view), `nav.ts`, `App.tsx`, `Learn.tsx` (card), `Bootcamp.tsx` (one line).
- **Not done:** manual browser QA; real character animation; Stage-6 growth sources.

### Practice V1 — Missions 01–05 (2026-10-04)
Scope: Practice only, Missions 01–05 only. Missions 06–30 are fingerprinted by test and unchanged.
- **Four reusable, data-driven step types** (`types.ts`, pure logic in `practiceEngines.ts`, UI in
  `PracticeSteps.tsx`): `quickReply` (hear a question → tap your response), `visualMatch` (hear → tap
  one of up to 9 tiles), `swap` (one sentence frame, several endings), `miniMap` (hear a direction →
  tap the way / spot on a 3×3 schematic). Wrong answers still never block: Try again / Continue.
- **Final challenge has two honest modes:** `ambush.mode` = `recovery` (the win is a
  conversation-help tool) or `speed` (known language, fast; never "use a tool"). A visual-match or
  mini-map step can be the speed challenge. Missions 06–30 keep the original, un-moded ambush.
- **Shared step definitions:** `practiceV1.ts` defines the steps of Missions 01, 02, 03 and 05 once
  for EN / FR / ES; Mission 04 gained `practice` / `review` in its spec (`author.ts`).
- **Per mission:** 01 — holiday / how-long removed, Quick Reply ×3, true recovery ambush; 02 — price
  board (Visual Match), "too expensive" retrieved, speed challenge on a price; 03 — Coffee Rush
  (Quick Reply ×6), "To go" retrieved; 04 — Swap It ×7 + Quick Reply ×5 replace the quiz; 05 — Mini
  Map ×4, "Where is the station?" retrieved, "How do I get to ___?" as a frame, map speed challenge.
- **Word-intro parity (real bug, fixed for 01–05):** the three languages primed different words in
  Missions 01 and 02. `PrimeWord.key` now names the concept; a test compares languages by key.
  French keeps 70 / 80 as declared language-specific extras.
- **Sentence ids:** added `phrase.money.one-box`, `phrase.coffee.medium`, `phrase.coffee.yes-please`;
  removed from Mission 01 `phrase.social.here-on-holiday`, `reply.social.how-long`.
- **Selective review:** 9–14 cards per mission instead of every sentence object.
- **Dialogue UI:** a screen with exactly one line is headed "say your line", not "pick your line".
- **Audit:** `READY_CORE30_COMPLETE_PRACTICE_AUDIT_SOURCE.md` regenerated; the generator knows the
  new steps and pairs word-intro items by key. 01–05: questions 66 → 97, auto-flags 57 → 27.
- **Not done:** manual browser QA (no browser tooling in this session); native review.
- Gates green: typecheck · lint · **1220 tests** · build (PWA) · smoke · parity.

### Core 30 — Curriculum V1.0 lock: final dialogue audit (2026-10-04)
Full detail: **[CORE_30_FINAL_CURRICULUM_REPORT.md](./CORE_30_FINAL_CURRICULUM_REPORT.md)** · video actions:
**[CORE30_FINAL_VIDEO_ACTION_MAP.md](./CORE30_FINAL_VIDEO_ACTION_MAP.md) (canonical; the 2026-10-04 map is archived as superseded)**.
- **Architecture untouched:** same 30 missions, order, ids and registry keys; checkpoints 10/18/24/30.
- **Dialogues:** 12 missions unchanged; small fixes in 01, 06, 07, 12, 13, 14, 16, 19, 23, 26 (+ one-line
  polish in 22, 29, 30); rewritten/rebuilt 04 (two scenes), 10 (border → taxi → hotel), 15 (allergy vs.
  diet, no guarantees), 25 (passer-by + police station), 28 (known language only).
- **Languages:** English "centre"; Spanish es-ES "billete"; French "Je ne crois pas"; Hebrew "לא נראה לי".
  AI linguistic review completed; native review still recommended.
- **Authoring:** Arrival Day (key 9) and No Subtitles (key 27) moved into the multilingual specs
  (`core/checkpoints.ts`); `MissionSpec.numbered` lets a cold mission keep its "Mission N:" headline.
- **Document:** multi-scene missions now print `_Scene N_` boundaries (`dialogueDoc.ts`).
- **Guards:** 21 lock checks in `core30.test.ts` (ids/keys pinned, es-ES vocabulary, per-mission audit rules).
- **Videos:** none touched. 15 files → KEEP 4 · MOVE 3 · REPLACE 7 · CHECK 1.
- **Practice:** architecture untouched; stale references repaired in 04, 13, 23, 25; mismatches remain in
  14, 15, 17, 26 (listed in the report). Sentence catalog: EN 315 · FR 314 · ES 312.
- **Closing micro-fixes:** Mission 30 states the duration before it is disputed; Mission 10's "Here you go." is
  scored as itself (`phrase.hotel.here-you-go`, an id for an existing Mission 08 line); six Spanish / Hebrew
  wording fixes. Sentence catalog: EN 316 · FR 315 · ES 313.
- Gates green: typecheck · lint · **1182 tests** · build (PWA) · smoke · parity. (Smoke has a pre-existing
  clock-timing flake in the trip-plan check — see the report's open issues.)

### Core 30 restructure — Pareto-first curriculum, 29 → 30 missions (2026-10-03)
> Entries below this one use the previous numbering (29 missions, checkpoints 9/17/23/29). Full
> detail, old → new mapping, video and Practice maps: **[CORE_30_RESTRUCTURE_REPORT.md](./CORE_30_RESTRUCTURE_REPORT.md)**.
- **Curriculum:** the **Core 30**. 8 new missions (Everyday Core · Time & Plans · Home, Family & Daily
  Routine · Hobbies & Free Time · Past & Recent Events · Future Travel & Plans · Opinions, Feelings &
  Reactions · Lost / Stolen / Police); Small Talk moved from 22 → 11; checkpoints now 10 / 18 / 24 / 30.
  Phases 3–4 renamed Everyday Life / City & Conversation.
- **Merged / moved out:** Restaurant Basics → Restaurant Meal; Hotel Requests → Fixing Problems;
  Paying Anywhere retired as a standalone mission. Street Food, Tickets, Wifi/SIM and Souvenirs →
  Extended Mission Pool (`EXTENDED_POOL` + `extended.ts`; content kept and tested, never shown).
- **Identity:** no id or registry key was renumbered. `day` is now visibly NOT the mission number
  (Taxi = `day` 6 = Mission 7); new missions use keys 30–37. Progress needed **no migration**.
- **Authoring:** `author.ts` + `core/*.ts` — 14 missions (8 new, 3 rewritten, 3 rebuilt checkpoints)
  are written once with EN / FR / ES / HE side by side and built per language.
- **Content repairs:** taxi ("how much did you expect to pay?"), hotel check-in (duplicated breakfast
  question), arrival checkpoint (breakfast never answered), small talk (answers now match questions),
  allergies + pharmacy (no safety guarantees), supermarket (unexplained fruit), emergency (lost
  passport moved out), fixing problems ("What did you order?" now answered).
- **Recovery:** 8th kit phrase "What does that mean?" (EN/FR/ES). The six help tools recur inside
  Core dialogues; still no recovery mission.
- **Audit finding:** the "missing French/Spanish lines" in the supplied reference Markdown were NOT in
  the runtime — all 29 old missions were already turn-for-turn identical across EN/FR/ES. A test now
  guarantees it for every Core mission.
- **Docs/tools:** `npm run gen:dialogues-doc` → `docs/ALL_LANGUAGES_DIALOGUES_BY_MISSION_V2.md`
  (test-bound); dialogue export numbered by mission number; pre-change snapshot in `docs/archive/`.
- **Not done (by design):** no video was generated/replaced/deleted; Practice/games were not
  redesigned (new missions use the existing step template). Sentence catalog: EN 316 · FR 315 · ES 313.
- Gates green: typecheck · lint · **1129 tests** · build (PWA) · smoke.

### Final frontend polish + stabilization (2026-10-01)
- **Path / מסלול:** the Learn destination is labelled "מסלול" / "Path" (tab, rail, title). Internal
  names (`bootcamp` view) unchanged.
- **Playback ownership (bug fix):** Listen's repeats leaked into the story reader / transcript /
  word listening through one shared settings record. Preferences are now per surface
  (`ready.playback.<scope>`), each keeping only the options its screen exposes; the story reader
  owns none. The engine's relative speed is removed entirely — ONE speech speed (Profile).
- **Sentence identity:** `…rest.ill-have` meant "the chicken" in Restaurant Meal and "the pasta"
  in Restaurant Basics → the Restaurant Meal sentence is now `…rest.ill-have-chicken` (EN/FR/ES).
  New `sentenceCatalog`: one canonical sentence per wording; re-declared wordings are aliases.
  Canonical counts: **EN 242 · FR 239 · ES 236** (was shown as 261).
- **Stories:** a visual story card (real cover, next unfinished story) in Listen opens the reader.
- **Mission entry:** one primary button on the mission overview; steps are shortcuts only after
  completion; the video offers one way forward; Videos screen no longer offers "I understood
  everything".
- **Home:** Quick Review is hidden until there is something to review; new desktop heading.
- **Removed from normal UI:** the dev diagnostics badges (now `?debug=1` + dev build only) and the
  floating Foundation button (now a row under "More practice").
- **Copy:** no directional arrows inside any interface string (tested); "ניגון רציף", "עוד דרכים
  לתרגל"; Hebrew sequence arrows in four mission descriptions now point the reading direction.
- **Conversation help:** six phrases is the correct set — "Sorry!" is defined in the kit but used by
  no mission since the Recovery mission was removed.

### Product IA + responsive UI refactor — Home · Learn · Listen · Profile (2026-10-01)
> Entries below describe the earlier navigation (Home · Bootcamp · Core · Profile, Home as a card
> menu, a three-tool Mission Hub). They are kept as history.
- **Navigation:** four destinations from one model (`app/nav.ts`) and one component (`AppNav`):
  bottom bar on phones/tablets, side rail on desktop (inline-start edge). "Core" is no longer a tab.
- **Home = coach:** Travel Readiness · Your next step · Quick review · Quick listen. Theme, speech
  speed, the mode grid, videos and stories left Home.
- **Travel Readiness:** completed missions ÷ plan length, derived (never hard-coded); detail screen
  listing every situation's real status. "Core sentences practiced" comes from the review log.
- **Learn:** phases → compact mission cards, one highlighted next step; 1 / 2 / 3 columns.
- **Mission overview:** Watch → Learn → Practice → Watch again (reward), over the unchanged
  step-flow. No-video missions get Listen as step 1.
- **Listen (new):** core sentences / dialogues / stories playlists from existing content; queue,
  now playing, repeats (חזרות), non-stop, three listening modes, Quick listen (10 min).
- **Profile:** all settings in one place (languages, the one speech speed + test, appearance).
- **Design system:** layout tokens (`--page-max`, `--focus-max`, `--rail-w`), `Icon`, `AppNav`,
  `PageHeader`/`BackButton`, `ProgressRing`, shared row/tile/tab classes; dark-mode contrast token.
- **Debt closed:** the double arrow on "Next mission" (arrow is now one direction-aware icon; copy
  carries none); recovery phrases moved last and renamed "עזרה בשיחה / Conversation help" in the
  library, flashcards and Listen; the legacy content-pack Mission screen retired from the journey.
- **Omitted on purpose (no real data):** achievements/badges, time-based progress bars, mission
  photos, "learned" phrase counts (we show "practiced", which the log supports), favourites.
- **Tests:** nav model, readiness, mission journey over all 87 missions, Listen playlists/modes,
  review picker, UI copy rules, store entry point. 923 tests.

### Bootcamp restructure — Recovery Toolkit removed, 30 → 29 missions (2026-10-01)
> Entries below this one predate the change and use the OLD numbering (30 missions, Recovery
> Toolkit as Mission 1 / "special" mission, checkpoints 10/18/24/30, videos `En_day2…`). They are
> kept as history; subtract one from any mission/day number ≥ 2 to get today's number.
- **Curriculum:** the Recovery Toolkit ("ערכת חילוץ — כשלא מבינים") is gone from the Bootcamp — no
  mission, no special card, no progress slot. **29 missions**; Mission 1 = Introduce Myself, Mission
  29 = A Complete Day Abroad Alone; checkpoints 9 / 17 / 23 / 29. Old mission N (2–30) = new N−1.
- **Files:** `day1.ts` (EN/FR/ES Recovery mission) deleted; `day2..30.ts` → `day1..29.ts` in all three
  languages, with `day:` keys, exports, cross-references and the in-mission "Mission N:" headline
  shifted (this also closes the old "headline is off by one" follow-up from the Pilot UX sprint).
- **Identity:** `BOOTCAMP_PLAN` entries gained stable `id` slugs; `special` / `CORE_MISSIONS` /
  `SPECIAL_MISSIONS` removed; display number and next-mission logic derive from plan order
  (`missionNumber`, `nextMission`).
- **Progress:** localStorage moved to `ready.bootcamp.v2.<lang>`, keyed by mission id (`progress.ts`).
  One-time migration from v1: old 2 → Introduce Myself … old 30 → finale; old Recovery completion,
  receipts and resume point dropped. v1 keys left on disk.
- **Videos:** renamed down by one — EN `2,3,4,5,7,8,9,11` → `1,2,3,4,6,7,8,10`; FR `2,3,4,5,6,9,11` →
  `1,2,3,4,5,8,10`. Real gaps remain (EN 5, 9; FR 6, 7, 9; everything from 11 up; no Spanish videos).
- **Recovery content kept:** `recovery.ts`, `fr/recovery.ts`, `es/recovery.ts` (reused by the other
  missions). Coffee Shop (EN) now bundles its four tools from the shared kit instead of importing
  the deleted mission. The dialogue player's `coaching` mode is dormant (nothing enables it).
- **Priming:** "please" / "s’il vous plaît" / "por favor" in Mission 4 is now a new word, not a ♻️
  review (it was introduced by the removed mission). Audit: 29 audited · 7 primed · 22 none.
- **Tests:** `bootcamp.test.ts` (count, first/last, order, continuous numbering, ids, registry
  parity, no Recovery mission, checkpoints, next-mission navigation, in-mission titles, video files
  exist, graceful no-video), new `progress.test.ts` (migration + round-trip).

### Sprint 13 — Core World Audit + runtime homograph fix (corpus 532 → 633) (2026-07-21)
Full audit of a user-supplied ~179-item Hebrew candidate list (the "why is `house` missing?" review) —
see **[CORE-WORLD-AUDIT.md](./CORE-WORLD-AUDIT.md)** for the per-item table. 183 unique concepts →
79 already present, **99 new**, 5 composed/duplicate. Placed by learning depth, not all early:
**Tier A 7** (angry, confused, lips, the NOUN `book`, notebook, pencil, eraser), **Tier B 44**
(story animals fox/pig/lion/bear/mouse/frog…, occupations, nature, instruments, larger transport),
**Tier C 48** (sports, entertainment, structures, household tools — contextual/Universal-Tap).
- **Reversed the Sprint-12 `book`(noun) rejection.** Root cause was a validator limit, not pedagogy:
  surface-uniqueness keyed on `kind:en` blocked a second `book`. Fix = pos-scoped key `kind:pos:en`
  in `corpus.ts`, so `book`(noun) coexists with `book`(verb "reserve") and `orange`(fruit) with
  `orange`(colour). Still forbids genuine same-pos duplicates. Smallest safe change; no slug renames.
- **+99 concept-first rows** across `data/{descriptions,visual-pilot,food-places,health-people,
  objects-home,transport-money,actions}.ts` (existing categories, no taxonomy change); `CORPUS_SIZE 532 → 633` (incl. chin + pot, added on review).
- **EN/FR/ES parity complete:** all 99 added to `fr-pilot.ts` + `es-pilot.ts` (AI-drafted, gendered,
  pending native review — consistent with pilot honesty policy). Packs regenerated: **633/633** in all
  three, 305 game-eligible. Distinct collision pairs verified (book noun/verb, orange fruit/colour,
  clock/watch) in en/fr/es. `chin` (beside eye/nose/lips) + `pot` (beside bowl/cup) added on review.
- **Runtime homograph fix (Universal Tap).** Pos-scoping let two concepts share a surface, but the
  tap index (`corpusIndex.bySurface`) was surface-only with an arbitrary iteration-order first-match —
  tapping "book" always hit the verb and silently dropped the noun. Now `buildCorpusIndex` keeps ALL
  senses (`sensesBySurface`), picks the primary deterministically (rank, order-independent), and the
  word sheet shows an **"Other meaning" chip labelled with the alternate's own gloss** (ספר / תפוז) —
  both senses reachable, no context-guessing, existing primary (booking) behavior unchanged. Files:
  `corpusIndex.ts`, `foundationStore.ts`, `TappableText.tsx`, `FoundationSheet.tsx`, `strings.ts`,
  `styles.css`. See CORE-WORLD-AUDIT.md §9.
- Gates green: typecheck · lint · **872 tests** · build (PWA) · smoke.

### Sprint 12 — Core World Vocabulary Phase 1 (corpus 511 → 532) (2026-07-21)
Closed the highest-value *everyday physical world* gaps that beginner Reading stories run on — the
travel-optimized corpus had none of `house/school/farm/sky/star/grandparents/people/rabbit/carrot/
potato/ball/bowl/clothes` nor the verbs `play/read/write/cook/wear/build/sing`. Pareto-selected (each
recurs across many stories + is known before school + is highly reusable); `book`(noun) rejected
(English surface owned by the "reserve" verb — one surface per kind), fairy-tale-only words dropped.
- **+21 concept-first rows** across `content/core-corpus/data/{visual-pilot,objects-home,food-places,
  health-people,actions}.ts`, all in existing categories (no taxonomy change); `CORPUS_SIZE 511 → 532`.
- **EN/FR/ES parity** kept complete: added all 21 to `fr-pilot.ts` + `es-pilot.ts` (identical slug set,
  enforced by `es-pilot.test.ts`), and the 7 verbs' authored Foundation examples to `frenchExamples.ts`
  + `spanishExamples.ts` (the fr/es coverage gate). Packs regenerated (`npm run build:core`): 532/532
  in all three, 225 game-eligible.
- Gates green: typecheck · lint · **862 tests** · build (PWA) · smoke. See **CORE-CORPUS.md**.

### Sprint 11 — Zero Start polish: depth, exercise variety & per-item audio (2026-07-19)
Polish pass on "מתחילים מאפס" (no redesign). Gates green (typecheck · lint · 862 tests · build · smoke).
- **Per-item replay everywhere.** A small, secondary speaker (`.zs-speaker`) sits beside every
  target-language item (introduce/recall/recognize prompt/build assembly/cloze sentence/dialogue NPC +
  every target-language answer option) — replays ONLY that line, correct locale + target voice, respects
  global speed, cancels prior speech, never speaks the Hebrew translation. Listening options stay silent
  until answered so the task isn't given away.
- **Translation audit + fixes.** Fixed the reported bug ("Je parle un peu français" → "אני מדבר/ת קצת"
  now "…קצת צרפתית"): the language-name glosses use a `{targetLangName}` placeholder resolved to the
  app-language name at render (targets hardcode the name in their own language so audio is right). Also
  "אפשר לחזור?" → "אפשר לחזור על זה?" and "אתה מדבר אנגלית?" → "אתם מדברים אנגלית?". A placeholder-sync
  test + a `{targetLangName}` regression test guard it.
- **Depth + exercise variety.** New data-driven exercise types (`picture`, `listen`, `cloze`) join
  introduce/recognize/build/recall/dialogue; modules rotate them with a natural word→chunk→sentence→
  dialogue progression, spaced micro-review, and end (m1–m7) with a **badged "🏆 אתגר שליטה" mastery
  stretch** (no new material, `masteryStart`). Modules grew from ~7 to 12–16 steps (107 total). Five new
  survival-noun chunks (coffee/station/hotel/ticket/bag) power picture recognition; all reuse existing
  Foundation concept ids (validated against all three packs). m8 is now a mixed no-new-material checkpoint.
- Progress/validation/tests extended (26 zerostart tests incl. per-language runtime-data checks that
  every picture/listen/dialogue/cloze yields distinct, answer-containing, playable options in en/fr/es).

### Sprint 10 — RTL fix, Reading playback restore & Zero-Beginner Path (2026-07-19)
Three-part mission. Gates green (typecheck · lint · 853 tests · build · smoke).
- **Part 1 — RTL answer buttons (Swipe Recall).** The "ידעתי / לא ידעתי" answer buttons map to
  PHYSICAL swipe directions (right = known, left = unknown), which are layout-independent. The row is
  now pinned with `.recall-actions { direction: ltr }` so the positive action is always physically on
  the RIGHT ("ידעתי →") and the negative on the LEFT ("← לא ידעתי") in RTL *and* LTR, with arrows
  pointing outward. Swipe/scoring/keyboard semantics unchanged. Guard test: `swipeRecall/rtlButtons.test.ts`.
- **Part 2 — Reading playback restored (Reading-scoped, not global).** Reading now offers all three
  voice orders — target only / target→translation / translation→target — each line in its own locale
  (target = learning voice, translation = app voice). The order is a **Reading-only** preference
  persisted in the reading store (`ready.reading.v1`) and applied to the shared Parrot engine purely as
  a per-surface `speakOrder` override (`SpeakOrderOverride` + `buildUtterancePlan(item, settings, order)`
  + `ParrotOptions.speakOrder`) — it never writes the shared `translation` preference, so Core /
  Dialogue Parrot playback is unaffected. Speed stays global. Exposed in the compact Reading settings
  sheet as "השמעה קולית" beside the existing mode (translation display) + speed; changing the order
  pauses playback so no stale speech continues. Tests: `playbackPlan.test.ts` (override behaviour),
  `preferences.test.ts` (no global `translationFirst`), `reading.test.ts` (order persists in the
  reading key, not the parrot key).
- **Part 3 — "מתחילים מאפס" (Zero-Beginner Path).** A new data-driven guided path
  (`features/zerostart/`): a shared chunk library + 8 cumulative modules (First contact → Readiness
  checkpoint) authored naturally in EN/FR/ES with one he/en gloss each. Learning loop per brick
  (introduce → recognize → build → recall → mini-dialogue). Progress is completed-step based, per
  language, persisted (`ready.zerostart.v1`), resumable from the first incomplete step; learning a
  chunk marks its Foundation concept viewed (idempotent sync, no double-count). Home shows an entry
  card + a first-use recommendation ("לא מכיר עדיין את השפה? כדאי להתחיל כאן."); the checkpoint reuses
  only taught material and graduates into the first real Bootcamp mission (never auto-completes it).
  Validation + progress + store + concept-id parity covered by `zerostart/zeroStart.test.ts`.
  **Honesty:** the EN/FR/ES Zero Start content is AI-authored and user-facing but **not yet natively
  reviewed** — FR/ES inherit Early-Access status (do not describe them as native-reviewed/shipped).
  Follow-up: no analytics abstraction exists in the app, so path/step events are not emitted yet.

### Sprint 8 — UI polish & pilot readiness (2026-07-19)
Polish-only pass before external testers (no new features/content/backend). Gates green (typecheck ·
lint · 825 tests · build · smoke).
- **Global BiDi / punctuation fix** (high priority): `TappableText` now renders target text with the
  correct `dir` + `lang` + `unicode-bidi: isolate`, so LTR sentences ("¿…?", trailing ".") stay correct
  under the Hebrew (RTL) UI — even when split into clickable word spans. Added a non-tappable sibling
  `TargetText` for places where a whole element is the click target (quiz-option buttons, feedback
  pills, prime chips). Routed the remaining plain target renders (Bootcamp transcript/assembled/prompt/
  ambush lines, quiz options, `AnswerFeedback`) through them. Covers Reading, Core Words/Sentences,
  Foundation, Bootcamp, Transcript, Quiz, Feedback, tappable/highlighted words.
- **RTL navigation**: the shared Parrot transport (‹ prev / ▶ / › next) and the Reading transport are
  forced `dir="ltr"` (media-player convention) so arrows are consistent in every UI direction.
- **Reading simplification**: the story is now the hero — it fills the scroll area. Reading mode +
  speed moved into a compact bottom **Sheet**; only the essential transport + settings + quiz stay
  visible. Reading is **sequential-only** (new `useParrotPlayback({ order })` lock; Random stays on
  Core/Transcript). Removed Loop/Pause/Sleep/Translation/Random from Reading.
- **Learning Hub**: exposes only **Core Words** + **Core Sentences** (Emergency/FAQ/Templates/Favorites
  removed from the grid + tabs; implementations kept for a future release). De-duplicated titles —
  screen title is the area (**Core**), cards are the activity.
- **Discoverability**: the one-time "tap underlined words" coachmark (existing `TapCoachmark`) already
  fires in Reading via `TappableText` — verified, no change needed.

### Sprint 7 — Reading Mode: Beginner Stories (2026-07-18)
Added a brand-new **Reading** learning surface — a REUSABLE reading system (not a one-off Stories
feature), with **Beginner Stories** as the first collection. Gates green (typecheck · lint · 825
tests · build · smoke). Reuses `shared/playback`, Foundation Universal Tap, and the localStorage
persistence convention — no second speech engine, no duplicated logic.
- **Reusable architecture** (`features/reading/`): `types.ts` (Story/Sentence/Quiz/Collection —
  collection-agnostic), `authoring.ts` (terse `s`/`title`/`mc`/`tf`/`order` helpers), `readingCore.ts`
  (PURE: `readingTimeMin`, `buildStoryItems`, `scoreQuiz`, `storyParityIssues`/`collectionParity`),
  `readingStore.ts` (mode pref · per-story resume position · completion · quiz score · reading
  streak), and `collections.ts` (registry whose `load()` DYNAMIC-imports each collection → code-split
  25 kB chunk, PWA-precached). Adding a future collection = one data file + one registry entry.
- **Beginner Stories** — 15 stories across A1/A1+/A2 (8 · 5 · 2 by level), each in EN (canonical) · FR ·
  ES with a Hebrew native gloss and a 3–4-question comprehension quiz. Folk tales (Three Little Pigs,
  Goldilocks) are ORIGINAL simplified adaptations. Vocabulary deliberately recycles animals/colors/
  food/fruit/veg/numbers/family/routines/clothing/house/weather/transport/market/verbs.
- **UI** (`Reading.tsx`): collection browse → story list (title · A1/A2 · est. time · done/resume) →
  full-screen reader. Three persisted **modes** — Original / Bilingual / Tap-to-reveal — sentence by
  sentence (generous spacing), each word **tappable** (Universal Tap → the ONE Foundation sheet;
  reading position is preserved since the reader never unmounts). Per-sentence 🔊 + whole-story play/
  pause/resume/repeat/loop/speed/sleep-timer/bookmark/Wake Lock all come from `useParrotPlayback` +
  `PlaybackControls`. Reached from a new **Read Stories** Home card (view `reading`).
- **Tests** (`reading.test.ts`, 15): lazy load, unique ids, level ranges, **language parity** (all 15
  complete in en/fr/es), playback-item + language-switch contract, quiz scoring, streak transitions,
  and store persistence (mode · forward-only resume · completion + best-score).

### Sprint 6 — Remove the Home Quick Translator (2026-07-18)
Removed the experimental Quick Translator from Home cleanly — Home now goes straight to Quick Settings,
the four action cards and Continue, with no dead UI, state, CSS or strings left behind. No change to
Missions, Foundation, Parrot Mode, Core, Bootcamp, language selection, progress or navigation. Gates
green (typecheck · lint · 811 tests · build · smoke).
- **Deleted** `features/home/QuickTranslator.tsx`, its pure logic `quickTranslate.ts`, and its test
  `quickTranslate.test.ts` (the whole feature was self-contained — nothing else imported them).
- **Cleaned** `Home.tsx` (removed the import + render + stale hero comment; nudged the first section's
  top margin so nothing feels cramped under the language strip), `app/styles.css` (removed the dead
  `.quick-translator` / `.qt-*` block), and `shared/i18n/strings.ts` (removed the four translator-only
  keys × en/he). Living docs (overview + project structure) updated to drop the hero from the Home
  description.
- No translator entry point remains in the production Home screen; `grep` for
  `QuickTranslator|quickTranslate|quickTrans|qt-` over `apps/web/src` is empty.

### Sprint 5 — Global speech-speed: add 0.5× (2026-07-18)
Extended the ONE shared Parrot-Mode speed configuration with a **0.5×** option so beginners can slow
every spoken sentence right down; default stays **1×**. No new engine, no duplicate speed logic, no
redesign. Gates green (typecheck · lint · 814 tests · build · smoke).
- **One source, propagated everywhere**: `PlaybackSpeed` (`shared/playback/types.ts`) is now
  `0.5 | 0.75 | 1 | 1.25`. The set is consumed once by `DEFAULT_SETTINGS`/`sanitizeSettings`
  (`preferences.ts`) and the `SPEEDS` selector (`PlaybackControls.tsx`), and flows through
  `buildUtterancePlan` → each `speak` step's `rate` → the existing `tts.speak(rate)` layer. Every
  Parrot surface (Core Words, Core Sentences, Dialogue Transcript, single-item taps) picks it up with
  zero per-surface change; the global speech-rate slider and per-line mission pacing are untouched.
- **UI**: the speed selector now exposes `0.5× · 0.75× · 1× · 1.25×` in that order everywhere it
  renders (label `${s}×`), with the active value shown selected.
- **Persistence**: unchanged shared `ready.parrot.settings` key; 0.5× survives refresh. Corrupt/legacy
  values still fall back to 1×.
- **Tests** (`playbackPlan.test.ts`, `preferences.test.ts`): 0.5× propagates to every spoken step;
  0.5× is accepted by sanitize (invalid → 1×); a real persist→load round-trip restores 0.5×.

### Sprint 4 — Complete Spanish learning-language integration (2026-07-18)
Added **Spanish (`es`, speech locale `es-ES`)** as a complete learning language at full parity with
English, through the existing data-driven seams only — no engine, schema, or pedagogy changes. Gates
green (typecheck · lint · 814 tests · build · smoke · parity · export · `gen:conversations` zero diff).
- **Registration** — `languages.ts` flips `es` to `available/coreAvailable/earlyAccess: true`,
  `bootcamp: 'full'`. Picker, onboarding, appStore validation, TTS voice profile (already present)
  and exports light up with zero screen changes. Saved EN/FR selections stay valid; invalid values
  still fall back to the pilot.
- **Bootcamp 30/30** — `features/bootcamp/es/` (recovery kit + `day1..30` + `index`), registered in
  `registry.ts` under `es`. Each mission mirrors its English counterpart exactly (step count, item
  count, dialogue count, speaker order, exercise semantics, checkpoint reuse days 10/18/24) with
  natural neutral-international Spanish targets and unchanged `{en,he}` glosses. No Spanish video yet →
  Mission 2 keeps its intro/again video steps but sets no `introVideo`, so they degrade to an honest
  "video unavailable" (never an English video).
- **Core 511 / Foundation** — `content/core-corpus/data/es-pilot.ts` realizes ALL 511 concepts onto
  the same concept rows (stable ids, categories, ranking, emoji preserved) → `core-es.v1.json` pilot
  pack via the existing builder. `spanishExamples.ts` supplies all 192 Foundation example sentences.
  Foundation, Universal Tap, Parrot Mode and Core games work in Spanish through the one shared path.
- **Validation** — `es/es-missions.test.ts` (30/30 structural parity + `es.*` ids + Spanish-primary +
  bilingual transcript + no French leaks) and `es-pilot.test.ts` (500/500 slug parity, no orphans,
  genuine Spanish forms). `scripts/parity.ts` measures ES: Core 511/511, Bootcamp 30/30, Fnd 192/192,
  Audio es-ES — all 100%.
- Honest status: Spanish content is **AI-drafted, pending native review** (marked Early Access).

### Sprint — Parrot Mode Completion: loop, sleep timer, speed, pause, prefs, bookmarks (2026-07-17)
Extended the ONE shared playback module (no second engine/controls; no content/schema/pedagogy
changes; `gen:conversations` zero diff; EN/FR parity + offline preserved). Gates green
(typecheck · lint · 740 tests · build · smoke). All logic lives in `shared/playback` and is available
identically on Core Words, Core Sentences and the Dialogue Transcript.
- **Continuous Loop** (`planNextCycle`) — OFF finishes (status `finished`, Wake Lock released); ON
  starts a fresh cycle (sequential from item 0; random reshuffles and avoids an immediate boundary
  repeat).
- **Sleep timer** (Off/10/15/30/60) — a framework-free `sleepTimer.ts` controller that counts only
  active playback time (pause pauses it, resume continues the remainder), resets on duration change,
  and on expiry stops cleanly, releases the lock, keeps the item as the resume position and shows a
  non-blocking notice + compact `M:SS` countdown. Disposed on unmount.
- **Playback speed** (0.75×/1×/1.25×) and **Pause duration** (Short/Normal/Long) — both flow from the
  ONE `PAUSE_PRESETS` mapping and the utterance plan through the existing `tts.speak(rate)`; no second
  speaker.
- **Persistence** (`preferences.ts`) — all seven prefs persist via the existing localStorage
  convention with `sanitizeSettings` validation/fallback; "currently playing" is never stored (no
  auto-start after refresh).
- **Listening bookmarks** — last item remembered per surface by stable content id
  (`words:<lang>` · `sentences:<lang>` · `transcript:<lang>:<dialogueId>`); returning refocuses it,
  a missing id falls back to the first item. Never auto-plays.
- **Random hardening + Transcript restart fix** — a shuffle is a complete cycle; pause/resume and
  repeat/translation/speed/pause changes never reshuffle; `restart()` now restarts the ACTIVE
  sequence (line 0 sequential; shuffle position 0 random) instead of confusing content index with
  shuffle position.
- **Wake Lock hardening** — held only while playing; released on pause/finish/expiry/unmount;
  re-acquired on resume and on visibility return; unsupported browsers are a silent no-op.
- **Controls redesign (progressive disclosure)** — primary row (Prev · Play/Pause · Next · Repeat)
  always visible; the rest (Translation · Order · Loop · Speed · Pause · Sleep timer) in a collapsible
  panel. A11y: translated aria-labels, aria-pressed/aria-expanded, `:focus-visible`, a polite
  status-only live region, reduced-motion honoured. All strings EN + HE.

### Sprint — Universal Listen Mode ("Parrot Mode") (2026-07-17)
One shared, content-agnostic listening architecture (no engine/schema/pipeline/pedagogy/Mongo
changes; no Bootcamp mission content changed — `gen:conversations` produces zero diff). EN/FR parity
preserved; offline preserved (uses the existing Web Speech TTS, no network). Full gate loop
(typecheck → lint → 715 tests → build → smoke) green.
- **New shared module `apps/web/src/shared/playback/`** — ONE playback engine + ONE controls
  component, reused everywhere. A surface provides only a list of `PlaybackItem { target, targetLang,
  translation?, translationLang? }`; the engine owns all behaviour.
  - `playbackPlan.ts` (pure, unit-tested) — `buildUtterancePlan` (target → pause → translation, ×
    repeat) and `buildOrder` (sequential / seeded shuffle). The tuning seam (pause durations exported).
  - `useParrotPlayback.ts` — the React engine: play / pause / resume-from-exact-item, sequential &
    random order, repeat ×1–3, translation on/off, wake lock, persisted settings. Run-token
    cancellation mirrors the Transcript play-all contract (a cancelled line never advances).
  - `wakeLock.ts` — guarded Screen Wake Lock (re-acquired on visibility while playing; no-op where
    unsupported). `PlaybackControls.tsx` — the single controls UI. `ListenPanel.tsx` — the reusable
    single-item "now playing" screen shared by Core Words + Core Sentences.
- **Integrated into three surfaces, zero duplicated playback logic:** Core Words gets a 🎧 **Listen
  Mode** mode; Core Sentences (Core Phrases) gets a 🎧 **Listen Mode** entry — both mount the same
  `ListenPanel`. The **Dialogue Transcript** (`DialogueReader`) was refactored to drive its existing
  scrolling/highlight/auto-scroll study sheet from the same engine + `PlaybackControls` (its bespoke
  play-all loop was deleted — no second player), gaining repeat / random / translation.

### Sprint — UX Improvements (answers · Home translator · Foundation review) (2026-07-17)
UX-only sprint (no engine/schema/pipeline/pedagogy/Mongo changes; no Bootcamp mission content
changed — `gen:conversations` produces zero diff). EN/FR parity preserved; offline preserved.
- **Answer choices no longer show the native translation.** In the "Your turn / choose the correct
  sentence" dialogue step (`DialogueStep` in `Bootcamp.tsx`), each answer card previously rendered
  the target line **and** its native gloss, so the learner could match Hebrew instead of
  understanding. The gloss is removed from every answer option (all languages, coaching + normal
  mode); the **question** (NPC line) keeps its translation and the post-answer feedback still shows
  full context. Other exercise types are unchanged (comprehension quizzes/replies show only the
  meaning by design; the Transcript reader stays bilingual).
- **Home hero replaced by a compact Quick Translator** (`features/home/QuickTranslator.tsx` + pure,
  tested `quickTranslate.ts`). Source is **locked to the UI language**, target **locked to the
  learning language** (no swap): the learner types and instantly gets the phrase they'll say abroad,
  with a 🔊 speaker (reuses `SpeakerButton`) and a 📋 copy. It is a **pure offline dictionary** over
  the vocabulary READY already knows (Core Corpus words + mission sentences) — no network, no API,
  offline intact. Language-agnostic (resolves the gloss in the active UI language, no English
  bridge). Honest empty state when a phrase isn't in the word bank. Compact — no added vertical
  weight vs the old "Your training" hero.
- **Foundation "Learn" is now always available.** The in-mission `FoundationHint` used to disappear
  once every building block was viewed; it now keeps a **Review** action (opens the guided session in
  review mode over the whole mission deck). Reviewing only re-reads word pages — it **never resets**
  Foundation progress (`openSession` doesn't touch `viewed`/`dismissed`). Renders nothing only when a
  mission has no Foundation words at all.
- Gates green: typecheck · lint · **706 tests** (+6 `quickTranslate`) · build (17 precache) · smoke.

### Sprint — More mission videos wired (2026-07-13)
- Added **5 full-conversation videos** to `apps/web/public/videos` and mapped each to its mission via
  the mission's optional `introVideo` (public path resolved against `BASE_URL`): **EN** `En_day7`→
  day7 (Taxi/Uber), `En_day8`→day8 (Hotel Check-in), `En_day9`→day9 (Shopping), `En_day11`→day11
  (Airport & Border); **FR** `Fr_day4`→fr/day4 (Coffee Shop). Same days-3–5 pattern (video in the
  hub / Videos experience, no injected video steps; only Mission 2 injects intro/again steps).
- The Videos experience auto-discovers these via `missionsFor(lang).introVideo` — **no code change**.
- Tests updated to lock the mapping (`bootcamp.test.ts` EN set now `[2,3,4,5,7,8,9,11]`; new FR video
  assertion in `fr-missions.test.ts`). **Verified in-browser** each plays from its lesson (readyState
  4, real durations 15–20s, actually playing). Gates green: typecheck · lint · **662 tests** · build.

### Sprint — Foundation UX polish: guided sessions, discovery, affordance (2026-07-13)
- **Guided mini-session from a mission.** The hint's **Learn now** now opens a guided run over
  EXACTLY the current mission's Foundation words (`missionFoundationWords`, pure): a header
  "Foundation Building Blocks", **Word X of N** + progress bar, **Prev / Next**, and a final
  **✓ Back to Mission**. Never browses the whole database. The FAB keeps the existing category
  browsing; Universal Tap keeps single-word "peek and return". New store mode `session` +
  `openSession`/`sessionGo` (unit-tested); architecture unchanged.
- **Learning-language example first.** Every word page shows the example in the LEARNING language
  first (spoken via its own audio button), the app-language translation underneath (deduped when
  identical) — `buildExample` (pure, tested). Consistent everywhere.
- **First-time discovery.** `FoundationOnboarding` — a one-time dialog on first Bootcamp arrival per
  learning language ("Got it"), then a **pulse** on the 🛟 FAB (`foundationCoach.ts` persistence).
- **Tappable-word tooltip.** `TapCoachmark` — a one-time tooltip anchored to the first tappable word
  ("Tap underlined words…"), auto-dismiss ~2s, dismiss on tap, `pointer-events:none` so it never
  steals the tap; claimed once globally + persisted.
- **Stronger tap affordance.** `.tappable-word` is now a subtle brand chip + 2px dotted underline
  with hover / active / focus-visible states — recognizable without making a sentence noisy.
- **Removed the duplicated word title.** A word page shows the word ONCE as the big page title; the
  sheet header no longer repeats it, and the gloss line is hidden when it equals the word.
- RTL verified (Hebrew UI: guided session, tooltip, learning-first example with Hebrew underneath).
  Gates green (typecheck · lint · **661 tests** · build · smoke). No architecture, taxonomy, progress,
  detection, shared-sheet or corpus changes — polish only.

### Sprint — Foundation complete: Universal Tap · Smart Detection · Progress (2026-07-13)
- **Universal Tap everywhere.** Every Core-Corpus word is now tappable across the app and opens the
  ONE shared Foundation word sheet — no duplicated UI. `TappableText` (pure `corpusIndex.ts` tokenizer:
  whole-word, greedy longest-match, lossless) marks Core words inside sentences (dialogue NPC line,
  tool step, Core Phrases, sentence flashcards); `TappableWord` is the single-word form (Core Words
  Browse). All funnel through `foundationStore.openWord` → `FoundationSheet`. Rows gained a reusable
  `shared/ui/SpeakerButton` so audio stays one tap away without nested-button hacks.
- **Smart Foundation Detection.** `FoundationHint` (in the mission player) surfaces the first
  building-block word the learner has never viewed as a tiny non-blocking "🛟 Missing Foundation
  Brick — learn it in 20 sec" banner: **Learn now** (opens the word sheet) / **Dismiss** (suppress
  forever). Never blocks progression; renders nothing when there's nothing new.
- **Foundation Progress** (motivational, never gates). `foundationProgress.ts` (pure) computes
  per-category `viewed/total` + an overall %, shown as bars on the sheet's category grid. Viewing a
  word page marks its concept viewed; **viewed + dismissed persist to localStorage**
  (`ready.foundation.viewed` / `.dismissed`), concept-id keyed so it holds across languages.
- **Word page integration**: translation · audio · examples · frequency stars · related missions ·
  **Foundation category** chip (falls back to the raw corpus category for tapped non-Foundation words).
- Any Core word is openable (not just the ten categories) via the shared single-word builder
  `buildWord`. New pure tests: `corpusIndex.test.ts`, `foundationProgress.test.ts` (+ extended
  `foundationContent.test.ts`). Verified end-to-end in Chrome (EN): hint→learn, inline word taps in
  dialogue/phrases, 511 browse rows, progress bars. Gates green (typecheck · lint · **654 tests** ·
  build · smoke).

### Sprint — Foundation System: data-driven building-blocks surface (2026-07-13)
- **New always-on 🛟 Foundation surface inside the Bootcamp** (an architecture sprint, not a content
  one): a floating action button on the Bootcamp map (hidden inside an active mission) opens a
  reusable bottom **Sheet** → 10 Foundation categories → word list → word page (target word,
  app-language translation, native audio, frequency stars + "Essential", example, and derived
  "Appears in" mission chips). No progression, no gating — pure Pareto "grab the missing brick".
- **Fully data-driven, zero content duplication.** Foundation is a curated VIEW over the existing
  **Core Corpus** packs (`core-{lang}.v1.json`), not new content. Categories are declared as DATA in
  `features/foundation/taxonomy.ts` (selectors over the language-independent `category`/`pos`/
  `conceptId` fields), so the surface scales from hundreds → thousands of words and lights up a new
  language with **zero code**. Proven for **English + French** by an end-to-end Chrome run and a
  coverage test asserting every category resolves in both `core-en` and `core-fr`.
- **Pure model builder** `features/foundation/foundationContent.ts` (+ tests): `buildFoundation`,
  `frequencyStars` (tier/rank → 1–5), `relatedMissions` (whole-word scan of real mission text via
  `missionsFor(lang)`). **New reusable primitive** `shared/ui/Sheet.tsx` (bottom sheet, RTL/theme
  aware) generalizing the `Modal` scrim — the seam a future Universal-Tap word sheet reuses.
- Shell wiring: `shouldShowFoundationFab` (pure, tested in `nav.test.ts`), mount in `App.tsx`,
  `foundationStore` (open/close), en+he strings, `.foundation-*`/`.sheet-*` CSS. Gates green
  (typecheck · lint · **640 tests** · build · smoke).

### Sprint — Complete priming coverage + global function words + French numbers (2026-07-12)
- **8 foundation missions primed** (EN 1–8; FR 1–4 in parity): added justified `prime` steps to EN
  Missions 2,3,5,6,7,8 and FR 2,3 (Day 1 + 4 already done). Every mission decision is recorded in
  `MISSION_VOCAB_AUDIT` (`vocabAudit.ts`, all 30) and **bound to reality** by `vocabAudit.test.ts`
  (decision ⇔ actual prime step). **30 audited · 8 primed · 22 explicitly no-priming-needed.**
- **New-vs-review tracking**: `PrimeWord.review` + `primeVocab.ts` (`priorPrimeVocabulary`) so later
  missions mark a reused word as ♻️ review, never re-teaching it as new; `prime.test.ts` proves every
  review word appeared earlier and every "new" word is genuinely new.
- **11 function words promoted to global Core** (corpus **500 → 511**): `with, without, and, or, here,
  there, can, more, less, medium, large`, each with a natural French realization (`avec, sans, et, ou,
  ici, là, pouvoir, plus, moins, moyen, grand` — Fr "large"=wide, size=`grand`). Now in Browse / audio
  / word-flashcards; `essential-words.test.ts` verifies the §4 essential set in both emitted packs.
  Packs regenerated (`npm run build:content`); corpus/parity/fr tests green at 511.
- **French numbers** (`fr/frenchNumbers.ts` + 36 tests): the ONE tested source of truth for spoken
  `fr-FR` 0–9999 incl. the vigesimal 70/80/90 rules (`soixante-dix`, `soixante et onze`,
  `quatre-vingts`+ -s, `quatre-vingt-un`, `quatre-vingt-dix`, …). Taught in-situation via a
  French-numbers priming step in Mission 3 whose forms are generated by `frenchNumber()` (no drift).
- Honest status: French content AI-drafted, **pending native review**; FR missions 5–30 remain unbuilt
  (so their audit rows describe the English mission's plan). See **[VOCABULARY-AUDIT.md](./VOCABULARY-AUDIT.md)**.
- Gates: typecheck · lint · **618 tests** (was 465) · build:content (511) · build (PWA) · smoke — all green.

### Sprint — Vocabulary priming + sentence flashcards + seeded randomization (2026-07-12)
- **Seeded shuffle utility** (`shared/util/shuffle.ts`, pure + 11 tests): uniform Fisher–Yates with an
  injectable/seedable RNG (`mulberry32`), replacing scattered biased `.sort(() => Math.random()-0.5)`
  calls. Refactored: Bootcamp quiz/replies/ambush option order, Picture Quiz rounds, Listen &
  NumberSprint distractors, session builder, Videos picker. Options no longer land in biased slots;
  tests prove no-missing/no-dup, seed determinism, order-varies, and ~uniform position.
- **Mission vocabulary priming** (`{ kind: 'prime' }` step + `PrimeStep` renderer): 3–8 building-block
  words on one "Before we speak" screen, tap-to-hear, optionally assembling into a canonical mission
  sentence (`buildFromItemId`) — sentences stay the learning unit. Added to **EN Day 1 + Day 4** and
  **FR Day 1 + Day 4** (café words `avec/sans` literally compose the French sentence). Language-
  agnostic + opt-in; `prime.test.ts` (11) enforces small sets, resolvable refs, prime-before-sentence.
- **Sentence flashcards** (`core/flashcards.ts` pure deck + `SentenceFlashcards.tsx`): flip / hear /
  next-prev / shuffle / direction toggle (comprehension ↔ recall), over the **canonical** mission
  sentences (`buildSentenceDeck` reuses mission item ids — no duplication), per-language (no English
  leak), shuffled per session. Wired into Core → Phrases as "🎴 Sentence flashcards". Tests (8).
- Essential vocab audit: pronouns/verbs/descriptions/politeness already exist as global Core concepts;
  connectors (`with/without/and/or`) and café `medium/large` are primed **in-context** (80/20). French
  hard numbers (`soixante-dix/quatre-vingts`) remain an honest gap. See **[VOCABULARY-AUDIT.md](./VOCABULARY-AUDIT.md)**.
- Gates: typecheck · lint · **465 tests** (was 435, +30) · build (PWA) · smoke — all green.

### Tool — Dialogue Export (cinematic screenplays for AI video/voice) (2026-07-12)
- Permanent **dev** tool: `npm run export:dialogues [-- --lang=fr --mission=5 | --all]`. Exports each
  Bootcamp mission's **main successful conversation** as a clean screenplay (learning language +
  English + Hebrew, `👤 NPC` / `🧑 You`) to `exports/dialogues/<lang>/mission-NN.md` +
  `ALL_DIALOGUES.md`. No recovery/wrong-answer/quiz/ambush/coaching, no ids/metadata/tables.
- Pure logic in `apps/web/src/features/bootcamp/exportDialogue.ts` (`cinematicTranscript` prefers the
  **direct** correct answer over a recovery tool) + tests (`exportDialogue.test.ts`, 7); CLI in
  `scripts/export-dialogues.ts`. Reuses `missionsFor` + `tr` glosses → **language-agnostic**: a new
  language exports automatically; a new app-language gloss = one line (`GLOSS_LANGS`). `exports/` is
  git-ignored (generated). Verified: en 30 + fr 4 files, no id/metadata leaks. See
  **[DIALOGUE-EXPORT.md](./DIALOGUE-EXPORT.md)**. Gates: typecheck · lint · **435 tests** green.

### Sprint — Cross-device TTS engine: scored voice resolver + outcome model (2026-07-12)
- **Scored VoiceResolver** (`shared/audio/voiceResolver.ts`, pure + 16 tests): ranks the OS's
  installed voices — exact locale +1000, ordered fallback locale, same-base region, preferred-name
  bonus, local-voice bonus, engine-default; **wrong language disqualified**. `en-US` beats `en-GB`,
  `fr-FR` beats `fr-CA`, a preferred name never overrides a wrong locale, and no correct voice →
  `null` (speak the locale tag, never a wrong-language voice).
- **Registry-driven profiles** (`voiceProfiles.ts`): locale = `languageTtsTag(lang)` (single source
  of truth — the old `LANG_TAG` duplicate table is gone) + per-language fallbacks/preferred names/
  natural test phrase (en/fr/it/es/ar).
- **Outcome model:** `speak()` now returns `Promise<SpeakResult>` (`ended|interrupted|error|
  unavailable`). Dialogue auto-advance, scripted you-lines, Transcript **Play-All** and the listening
  reveal proceed **only on `ended`** — a superseded/cancelled utterance never advances the UI (fixes
  a real stale-callback bug). Mocked-engine tests cover ended/interrupted/unavailable + locale.
- **Voice loading** hardened: bounded `ensureVoices()` (≤1.2s, `voiceschanged` + poll, no infinite
  loop), voices refreshed on the unlock gesture. Preserved Chrome keep-alive + visibility-resume +
  iOS gesture-unlock + global speech-rate (all still green). `prepareTextForSpeech` strips emoji only
  from the spoken string (display unchanged).
- **Test Voice** now speaks the **active learning language's** natural phrase and shows the resolved
  locale + voice + an honest note when the accent is a different region / a system voice.
- **Explicit accent match quality** (correction pass): `exact-locale` / `approved-fallback` /
  `same-language-different-region` / `browser-managed` / `unavailable`. **Regional accents are not
  equivalent** — en-US ≠ en-GB, fr-FR ≠ fr-CA, es-ES ≠ es-MX; only registry-approved locales are
  `approved-fallback` (today: region-neutral base only), and a different region is degraded/last-resort,
  never surfaced as native. Tests assert this.
- **Honesty:** Chrome/Safari/iOS/Android/Edge reliability is **implemented from browser documentation,
  NOT validated on physical devices** in this environment (mocked-engine tests only). Device QA matrix
  is pending. See **[TTS_RESEARCH.md](./TTS_RESEARCH.md)** §10.
- Gates: typecheck · lint · **428 tests** · build · smoke (offline).

### Sprint — Display consolidation + French missions 3–4 + Early Access end-state (2026-07-12)
- **Canonical display resolver adopted in the real app.** `resolveLearningItem(item, appLang,
  learningLang) → LearningDisplayModel` (`shared/i18n/display.ts`) is now the single path Core Words
  (browse) and Core Phrases use — primary target text + app-language gloss + audio(text+lang) + both
  directions + review id, in one object. Games/Bootcamp drills consume the same primitives
  (`speak(learningLang)`/`L`/item-id) and are documented as equivalent policy. Permanent rule added:
  no learning-UI component independently re-selects realization/gloss/TTS/direction/review id.
- **French Bootcamp 2/30 → 4/30**: authored visible **Mission 2 (Numbers & Money, day3)** and
  **Mission 3 (Coffee Shop, day4)** — natural spoken `vous` French, `fr.*` ids, `tr:{en,he}` glosses,
  full branch/recovery/ambush/transcript parity with English (parity checker: steps/items match, no
  dead ends). New test `fr/fr-missions.test.ts` guards fr ids, French-primary lines, bilingual transcripts.
- **Early Access completion state** (Part C): after the last built French mission, Victory shows an
  honest "you're at the front of Early Access — more coming soon" card + Back-to-map, and never
  offers a next-mission that routes into unbuilt content.
- Honest coverage: **visible Missions 1–3 + Recovery** playable; Missions 4–10 remain Coming Soon
  (this sprint targeted 10 — delivered 3; the remaining 7 are pure content on the same pattern).
  Gates: typecheck · lint · **402 tests** · content + production build · parity. English unchanged.

### Sprint — True any-to-any multilingual architecture + proof (2026-07-12)
- **Any-to-any display rule** (`shared/i18n/display.ts` `resolveDisplay`): one pure function maps
  (concept, appLang, learningLang) → primary target realization + app-language gloss (the SAME
  concept realized in the app language — **no English bridge**) + TTS locale + independent RTL/LTR +
  review id (`concept@learningLang`). `LocalizedText` was already an open map; this makes the display
  rule explicit and testable.
- **Proof (architectural evidence, not shipped languages):** `display.test.ts` (14 tests) proves
  **Arabic UI → Spanish** and **Spanish UI → French** with correct primary/gloss/TTS/RTL/review-id
  and **no English in the visible flow**, plus RTL-target-under-LTR-app, progress isolation by
  learning language, English-leak detection, and "future language = data" (a `de` realization
  resolves with zero engine change).
- **Registry generalized:** `capabilities(code)`, `languageDirection(code)` (RTL is not Hebrew-only),
  `languageTtsTag(code)`; additive capability fields (coreAvailable / bootcamp / appUi / nativeReviewed).
- **Any-to-any validator:** `assertPairsComplete` fails loudly when an enabled pair would fall back to
  English (missing realization or app gloss); distinguishes error vs early-access vs pending review.
- **Audit outcome:** the platform was already largely general (open `LocalizedText`, keyed
  realizations, per-language progress/TTS/missions, Mongo `Mixed` realizations, `itemId`-scoped review
  events). Honest gaps remain: production app languages are **en/he only** (no es/ar UI dict), and
  `en` stays the LocalizedText safety pivot. Arabic/Spanish are **proof-only**, not production. New
  doc: **[MULTILINGUAL-ARCHITECTURE.md](./MULTILINGUAL-ARCHITECTURE.md)**. Gates: typecheck · lint ·
  **398 tests** · content + production build · parity — English & French unchanged.

### Sprint — Polish / QA (replay · Picture Quiz reveal · Core Phrases leak) (2026-07-12)
- **Replay after CORRECT answers (root cause in shared `AnswerFeedback`).** The correct branch
  rendered the prompt as static text (no replay); only the wrong branch used the replayable `<Line>`.
  Now the correct branch shows the prompt with its replay button whenever it carries audio — one fix
  covers every caller (Picture Quiz, comprehension drills, dialogue, ambush, quiz, expected-reply).
  Replay uses the active learning language and never records review or advances.
- **Picture Quiz no longer reveals the translation before answering.** Removed the pre-answer
  learner-language line; the question now shows only the foreign word + speaker + image options.
  The translation appears in `AnswerFeedback` after answering (every language combination).
- **French Core Phrases leak fixed at root.** `Core.tsx` built the phrase list from the English
  `DAYS` + imported English `RECOVERY_ITEMS` and spoke `speak(text,'en')`. Now it sources from
  `missionsFor(learningLang)` (survival kit = the language's own recovery tools, language-agnostic
  `.phrase.recovery.` matching) and speaks the active language. Verified: French shows French
  ("Désolé, je ne comprends pas." / "Je m’appelle Dan."), English unchanged.
- Audit: no remaining hardcoded `speak(…, 'en')`, English `DAYS`, or `startsWith('en.…')` in app
  code. Gates green: typecheck · lint · **384 tests** · content + production build · parity.

### Sprint — French Early Access enabled (2026-07-12)
- **French is now selectable as an Early Access language** (`available:true` + `earlyAccess:true`,
  badge in onboarding/Profile pickers). Complete French Core 500 + both Bootcamp missions are usable;
  unbuilt missions show honest **"Coming Soon"** and cannot be entered.
- Closed four real leak-paths first (evaluated before enabling): (1) **per-language Bootcamp
  progress** — `ready.bootcamp.v1.{lang}` with one-time legacy→`en` migration + reload-on-switch, so
  English completions never appear on the French map and switching never resumes into another
  language's mission; (2) **Home Continue/Next** now reads `missionsFor(learningLang)` (can't start an
  unbuilt French mission); (3) **Videos** reads the active language's missions (French shows the
  honest empty state, never English videos); (4) **map cards** show "Coming Soon" and gate
  completion/resume by `built`. Gates green: typecheck · lint · **384 tests** · build · PWA · parity.

### Sprint — French content: Core Corpus 500/500 + Bootcamp missions (2026-07-12)
- **French Core Corpus is COMPLETE: 500/500 concepts.** Authored the remaining 300 French
  realizations (`data/fr-pilot.ts`); `core-fr.v1.json` now ships **500 words, 218 game-eligible —
  identical counts to English**. `corpusParity('fr')` = 0 missing, 0 orphans; ids/categories/metadata
  identical to English by construction (only the realization differs). Legitimate target-language
  homographs (porte = door/gate, café = coffee/café, fille = girl/daughter, place = seat/square) are
  allowed — the games key on concept id + emoji, not the surface string.
- **French Bootcamp: missions 1–2 authored** (`fr/day1.ts` Recovery Toolkit, `fr/day2.ts` Introduce
  Myself) + shared `fr/recovery.ts`. Each plays through the SAME engine and the parity checker
  confirms structural equivalence to its English counterpart (23/23·7/7, 16/16·13/13) with no
  dead-end branches. `npm run parity`: **corpus 100%, Bootcamp 2/30**.
- **Honest status:** vocabulary parity is DONE; the remaining work is **28/30 Bootcamp missions**
  (pure content, one `fr/dayN.ts` per mission). French stays `available:false` until the Bootcamp is
  complete enough to not drop a learner into "not built" missions. Gates green: typecheck · lint ·
  **384 tests** · content + production build · parity.

### Sprint — Language-agnostic engine + French parity machinery (2026-07-12)
- **The Bootcamp is now language-agnostic** (the real refactor, not a translation). Removed every
  English assumption in the engine: (1) a single English `DAYS` map → a pure, store-free
  **`registry.ts`** with `MISSIONS_BY_LANG` / `missionsFor(lang)` (a language with no missions shows
  honest "not built", never English); (2) hardcoded `speak(text,'en')` in ~23 spots → `speakL` (the
  active learning language); (3) Hebrew-only dialogue translations (`node.he`) → app-language-aware
  **`tr:{en,he,…}`** via the pure `dialogueTr` helper (English stays byte-identical by fallback);
  (4) transcript now carries `tr`; (5) English-only id-prefix checks (`startsWith('en.phrase…')`)
  → language-agnostic `.includes('.phrase…')` so coaching/mastered-phrases work for any language.
- **French Mission 1 (Recovery Toolkit)** authored and registered under `fr` — French target lines
  + `tr` glosses, `fr.phrase.*` ids (French progress/review isolated from English). It plays through
  the SAME engine; parity checker confirms it structurally matches English mission 1 (23 steps, 7 items).
- **Parity validators (Phase 7)** — pure, tested, and runnable (`npm run parity`): `corpusParity`
  (every concept must have a realization; no orphans) and `missionParity`/`unreachableOrDeadEnds`
  (same mission set, structurally equivalent, no dead-end branches). `assert*` FAIL the build for any
  language declared complete-but-incomplete. Honest dashboard today: **FR corpus 200/500 (40%),
  Bootcamp 1/30 (3%)** — measured, not claimed done.
- **French Core vocabulary** now 200 concepts (`data/fr-pilot.ts`), built into `core-fr.v1.json`
  (PWA-precached) — Core Words + Picture Quiz + Swipe Recall + TTS all work in French from it.
- Adding the NEXT language (es/it/de/pt) is now primarily content: realizations + a mission set +
  registry line. Gates: typecheck · lint · **383 tests** · content build · production build green.
- **Honest status: French is NOT at feature parity and is not user-selectable yet** (`available:false`).
  The engine is ready; the remaining work is content (300 corpus concepts, 29 Bootcamp missions). See
  **[FRENCH-PILOT.md](./FRENCH-PILOT.md)**.

### Sprint — Vocabulary-game fixes + French foundation (2026-07-12)
- **Picture Quiz "stuck on feedback" fixed (Part F).** Root cause was **not** a state bug — the
  advance state machine was correct — but a **stacking/occlusion** bug: the feedback's fixed
  `.action-zone` Continue button (`z-index:15`) sat *behind* the permanent bottom nav
  (`z-index:20`) on the Core tab, so the tap never landed. Fix: a Core learning-game session is now
  a focused, nav-less flow (new `appStore.coreGameActive`; `shouldShowNav` in `apps/web/src/app/nav.ts`
  hides the nav) — the same rule Bootcamp missions already use. Progression is also protected by a
  pure reducer (`advanceQuiz`/`isQuizComplete` in `pictureQuiz/rounds.ts`) with tests.
- **Swipe Recall icon ambiguity fixed (Part E).** Cards now show the concept meaning in the
  learner's app language **below the emoji before reveal** (pure `cardFace` in `swipeRecall/engine.ts`),
  so 🚻 is unmistakably "toilets" without giving away the target word; the target French/English word
  still waits for the press-and-hold reveal. RTL-safe, no change to requeue or review events.
- **Games are learning-language aware.** Both games take a `lang` prop and speak the active learning
  language (was hardcoded `'en'`).
- **French foundation (content-only, honest).** `validateCorpus` takes an injectable `declaredLangs`
  so partial-pack rejection is testable per language; a validated 17-concept French **proof slice**
  (`content/core-corpus/fr-proof.ts` + test) proves French flows through the same builder to a valid
  `core-fr` pack. French is **not** in `DECLARED_LANGS` and stays `available: false` — the full Core
  500 + Bootcamp are a separate sprint. See **[FRENCH-PILOT.md](./FRENCH-PILOT.md)**.
- Gates: typecheck · lint · **363 tests** · content build (`core-en` = 500 words) · production build
  + PWA precache all green. English pilot unregressed. Manual device verification (iPhone Safari/
  Chrome, RTL long-press/swipe) still recommended before release.

### M0 — Foundation & Engine
- npm-workspaces monorepo, TS strict (project references), ESLint 9 + Prettier, Vitest.
- `packages/content-schema`: zod schemas for every content + user-state entity (PDF §12).
- `packages/engine` (pure, zero I/O): FSRS-inspired memory model `R(t)=exp(−t/S)` with
  per-mode evidence weighting (swipe = weak prior); deadline-aware greedy scheduler
  (`value × R-gain / seconds-cost` toward R at departure, long-horizon after the trip);
  plan engine (weighted tier selection ≤85% capacity, situation ordering, new-item taper,
  graceful re-plan); readiness rules (notStarted/inProgress/ready/fading, spaced verification,
  emergency L3 gate). Coverage ~98% statements / 91% branches (bar: 85%).
- **Simulated-learner proof**: virtual learners with configurable forgetting rates run a real
  7-day × 30-min plan; ≥80% of Tier-1 phrases reach L2+ at departure; the scheduler never
  exceeds the daily budget; holds across a 5-seed cohort.

### M1 — Content
- `content/it-IT/pack.yaml`: 182 Tier-0/1 items — 10 situations (core phrases, 4–6 likely
  replies each, recognition words, one branching dialogue, ≤3 culture tips), 14 politeness-glue
  phrases (fluent target), 26-number curriculum incl. prices/time stages. `it-IT v0.1.0`,
  `needsNativeReview: true`.
- Pipeline: YAML → zod validation → referential/tier/dialogue integrity → versioned JSON pack +
  manifest into `apps/web/public/content/`. `validate:content` is the CI gate (8 content tests).
- TTS integration point: asset-path convention + `AudioResolver`/`TtsProvider` interfaces; Web
  Speech API fallback in the app; real recordings swap in per-item with no client change.

### M2 — App (MVP)
- `packages/data`: `DataProvider` interface; `MockProvider`; `LocalProvider` = permanent
  IndexedDB offline layer (append-only event log, sync queue, pack cache, projection via the
  shared engine); `ApiProvider` (M3).
- React 18 PWA (feature-sliced, Zustand): onboarding (§10.1), Home/Mission Control, Session
  Player with one interaction shell and modes 1–6 (Swipe Triage, Flash Recall with latency
  fluency evidence, Echo, Understand-the-Answer with logged slow-replay, Number Sprint with
  personal best, Situation Simulator with branching dialogues), Warm-up→Learn→Integrate→Close
  with capability summary, 3-strike relearn loop, instant per-drill persistence
  (interruptible), Readiness Board (incl. Fading + projected recall), Phrasebook, Emergency
  Card (huge type, show-to-a-local, 112), Plan & Settings with honest re-planning.
- PWA: manifest + service worker; app shell and content pack precached; fully offline after
  first load. Calm two-accent design, thumb-zone actions, no gamification anywhere.

### M3 — Backend, Sync & Google Auth
- Express `/api/v1` (PDF §13): content manifest, anonymous users (adopt client id), plan CRUD,
  idempotent `POST /me/review-events:batch`, memory-state restore, session logs, readiness.
  zod validation everywhere, typed `AppError` middleware, async-safe handlers.
- MongoDB (Mongoose) per §12.3 with indexes; `reviewEvents` append-only; `memoryStates`
  re-projected by the same engine code the client runs.
- Google Sign-In: GIS button (client) → ID-token verification (`google-auth-library`) → JWT
  httpOnly cookie → anonymous→Google identity merge (events moved, state re-projected, plan
  kept). `.env.example` + RUNBOOK document the console steps.
- 10 Supertest API tests against mongodb-memory-server.

### M4 — Hardening & verification
- Error handling: AppError middleware, per-feature ErrorBoundaries, audio fallbacks that never
  dead-end a drill, sync retry with exponential backoff + online-event trigger, user-facing
  retry states in onboarding/init/plan.
- `npm run smoke`: scripted plan → session → events persisted → readiness updates → offline
  reload over the real built pack — 15/15 checks pass.
- Fixed during hardening: planner tier selection now uses weighted item costs (recognition =
  0.35× production per §6.3), so the flagship 7-day × 30-min user correctly gets Tier 1; tier
  selection also caps at the pack's deepest authored tier. Regression-tested.
- Final: 74 tests green, typecheck/lint clean, production builds of web + server.

## Known gaps (honest list)

1. **Content needs native review** — `needsNativeReview: true`; a native Italian speaker must
   sign off per R1. Culture tips are written in Italian; consider English for MVP users.
2. **Audio is Web Speech API TTS** until real recordings (or neural TTS files) are dropped into
   `apps/web/public/audio/it/` — the swap path is built and tested.
3. **Echo mode has no mic record-and-compare** (D017) — v1.1 addition.
4. **Google Sign-In needs your Google Cloud client id** (RUNBOOK steps); until then the app
   runs anonymous + fully offline.
5. **Dev-tooling npm audit findings** (vitest/vite dev-server advisories) require major-version
   bumps of the test/build toolchain; they do not affect production artifacts. Tracked, not
   fixed, to avoid destabilizing the verified toolchain (D026).
6. **In-Trip Mode, Sign Scan, Panic Mode, more languages** — per PDF roadmap (v1.1+), not MVP.

## Decision log

See `docs/DECISIONS.md` (D001–D026) — one line of reasoning each, keyed to PDF sections.

## Verification snapshot

```
typecheck  ✓ tsc -b (schema, engine, data, server) + content + web
lint       ✓ eslint (0 problems)
tests      ✓ 74 passed / 74 (engine 41 · content 10 · data 13 · api 10)
coverage   ✓ engine ~98% stmts / 91% branches (bar 85%)
build      ✓ packages + content pack + PWA (precache 13 entries) + server dist
smoke      ✓ 15/15 checks (plan → session → persistence → readiness → offline reload)
```

---

## M5 — UX overhaul (2026-07-05)

Rebuilt the presentation layer as a complete ecosystem per the founder's UI/UX refinement brief.
The engine, data providers, server and tests are untouched and still green.

- **Multi-language platform**: language registry (🇺🇸 🇪🇸 🇫🇷 🇮🇹 🇸🇦) with per-language accent
  themes, native names and RTL; dynamic UI language (en + he shipped) — adding a language is a
  dictionary + a content pack, zero screen changes. Italian is the first shipped pack (R1);
  the founder's fr/es/en/he vocabulary bank seeds the next packs.
- **Mission-first**: Today's Mission card previews the scheduler's real output with estimated
  minutes and a single Start button; the whole app funnels into it.
- **Equal content surfaces**: bottom nav — Mission · Words · Phrases · Situations · Practice.
- **Travel Confidence**: per-situation rings + the four honest badges; detail view with
  projected recall at departure.
- **Practice hub**: six mini-games (Swipe, Recall, Listening, Speed Challenge, Simulator, Echo)
  reusing the session runtime and the honest evidence model.
- **Micro-interactions**: check-pop, haptics, staggered entrances, breathing CTA, animated
  rings/progress — no XP/coins/streaks/confetti anywhere (P6).

Verification after M5: 74/74 tests, typecheck + lint clean, PWA production build (13 precache
entries), engine untouched at ~98% coverage.

---

## M6 — Real MongoDB-backed data (2026-07-05)

- **Connected to the real cluster** via `MONGO_URI` in `server/.env` (never logged);
  `npm run seed:all` populated: it words 51 · it phrases 131 · it situations 10 · bank words
  3,000 (from the 1,000-row fr/es/en/he vocabulary bank, full import report printed) ·
  5 contentPacks rows. Re-run inserts 0 (idempotent).
- **Live API verified** against real Mongo: /health {mongo:"connected"}, /content/languages
  (5 languages with counts), /words?languageCode=fr → 1000, /content/packs/it/full → full
  engine payload (58 KB).
- **New API surface** (Routes → Controllers → Services → DAL): health, content/languages,
  content/packs(+/:lang, /:lang/full), words, phrases, situations, review-events,
  memory-states, practice-sessions(+end), readiness — all zod-validated, anonymous-friendly.
- **Frontend**: ApiProvider now fetches the pack API-first and caches it into IndexedDB;
  falls back to the static pack when the server is down (tested).
- **Languages**: it = active (pipeline-validated; native review still pending) · en/es/fr =
  coming_soon (bank words seeded; need travel phrases + situations) · ar = coming_soon
  (needs full pack + RTL review).
- **Google Auth**: implementation already present; still needs your `GOOGLE_CLIENT_ID`
  (+ VITE_ vars). GOOGLE_CLIENT_SECRET is NOT required for the ID-token button flow.
- Verification: 92/92 tests, typecheck/lint clean, prod builds, SMOKE PASS.

---

## Epic 1 — Schema Freeze executed (2026-07-05)

LocalizedText canonical schema live across content-schema → pipeline → packs (it 0.2.0) →
Mongo (reseeded in place, 0 new rows) → API → web UI (L() at every render site). Hebrew UI
now renders situation names + culture tips in Hebrew with English fallback elsewhere; culture
tips re-authored en+he. P0 fixes: zero-drill guidance state, per-game practice eligibility,
jargon-free copy, anonymous restore wired. Verification: 97 tests, typecheck/lint clean,
production build, SMOKE PASS, live API checks (he title + localized tip via /packs/it/full).
Remaining Epic 1 tasks (next): ID namespace unification (T2), Moment schema (T3), quality
field (T4).

---

## Sprint 6 — Bootcamp Foundation (vertical slice)

20-day capability plan (data + landing map: Day 1 "I can survive" → Day 20 "a whole day
abroad alone") with per-day objective/confidence gain/targets/skills/feeling/why/prepares-next.
Day 1 fully playable in Hebrew UI (~20 min): welcome → briefing → stuck-traveler dialogue
(watch) → 7 survival tools listening-first (hear→meaning→say) → listening quizzes → swipe
game → dialogue (play, choice points) → fast-sentence confidence ambush → evidence receipts →
day summary + capability card. Real events into the log; resume + replay; walkthrough fixes
(speech-complete advancing, StrictMode-safe transcript, clear ambush CTA). 113 tests green.

---

## Sprint 7 — READY Missions (2026-07-06)

Chrome audio fixed at the root (cancel/speak race + utterance GC + voice priming — D051).
Bootcamp redesigned into 30 missions / 5 phases with cold checkpoints (plan data + map UI).
Deep Moment architecture: dialogue TREES rendered one line at a time with branching recovery
beats; Expected Replies as a first-class comprehension step. Mission 1 rebuilt interactive;
Mission 4 "Coffee Shop" built as the depth exemplar (full barista question-chain). Mission
Complete screen drives the one-more-mission loop. 121 tests green incl. dialogue-graph
validators; typecheck/lint/build/smoke pass.

---

## Sprint 8 — Production Content Acceleration (2026-07-07)

Chrome audio fixed at the TRUE root (D056): the blocker was Chrome's autoplay/gesture-unlock
policy, not the Sprint-7 cancel/speak race — the prior setTimeout defer had made it worse.
Engine now primed inside the first user gesture + explicit unlock on Start, with a dev-only
audio diagnostics panel, a Test Audio button, an always-visible "enable sound" card on the
mission map, and never-silent fallbacks. Missions 2–10 built as pure data on the single Mission
player (Introduce Myself, Numbers & Money, Restaurant, Directions, Taxi, Hotel Check-in,
Shopping, Arrival-Day checkpoint): listening-first tools, Expected-Replies comprehension,
branching recovery-beat dialogue trees, off-script cold opens, evidence receipts. 32 mission
concepts (recovery kit + core say-phrases + expected replies) seeded idempotently through the
pipeline into Mongo (35 total incl. samples) with English playable and es/fr/it/ar honest
DRAFT realizations flagged for native review. Typecheck 0 / lint clean / 143 tests / build /
smoke all green; seed reruns idempotent (0 inserted, 35 updated).

---

## Sprint — Pilot UX Improvements (real pilot feedback, 2026-07-09)

UX-only sprint driven entirely by real pilot testers. No engine/schema/pipeline/pedagogy changes;
Bootcamp content (phrases, replies, dialogues) is untouched — only placement, presentation and
navigation improved.

- **Removed the redundant "I said it" screen** in the Practice tool step. The flow was
  Learn → Hear → "I said it" (which just repeated the same sentence and made testers think the app
  had frozen) → Next. It is now Learn → Practice (say it aloud) → Next, on one screen. The echo
  evidence event is still recorded.
- **Transcript navigation**: the tiny back arrow is now a large, rounded, mobile-friendly icon
  button (52px target), and a **✓ Finish** button returns to the Mission Hub — navigation only, no
  progress reset.
- **First-launch App Language step**: on the very first open the app asks for the app language
  (עברית / English) *before* anything else, instead of assuming English.
- **Language names shown in the app language** (Task 4): a Hebrew UI now shows אנגלית / ספרדית /
  איטלקית / צרפתית / ערבית; an English UI shows English / Spanish / Italian / French / Arabic
  (`languages.ts` `names` + `languageName()`), everywhere trip languages are listed.
- **Core is now a knowledge-center shell** with tabs — Core Phrases (live) · Core Words · Core
  Patterns · Common Questions · Emergency · Favorites (all honest "coming soon"). Structure only,
  no faked content.
- **Survival Toolkit relocated** (biggest reported problem): ex-Mission 1 confused almost every
  tester because its answers are escape tools, not answers to the conversation. It is renamed
  **Recovery Toolkit**, marked **special/optional** (no number), and placed at the end of the
  Bootcamp map. The numbered journey now begins with **Introduce Myself** (#1) and runs 29 missions
  (1–29). The mission's content is unchanged; `day`/DAYS keys and persistence ids are unchanged —
  display numbering is purely presentational (`missionNumber()` / `CORE_MISSIONS`).
- **Mission mapping bug fixed + fully validated** (Task 7): Mission 5's card said "Fast Replies I"
  but opened the Restaurant sit-down-meal content (day5) — the ear-only "Fast Replies" slot never
  had content. The card is corrected to **Restaurant Meal** (distinct from Mission 13's "Restaurant
  Basics" to avoid two identical cards). A script now verifies all 30: every card's title == its
  hub == its content, with a victory summary and a transcript dialogue present. Missions 2 & 3 card
  wording was harmonized to their content ("Introduce Myself", "Numbers & Money").

Verification: typecheck 0 · lint clean · **281 tests** · production build (13 precache entries) ·
SMOKE PASS · `gen:conversations` regenerated. Known follow-ups: the internal "Mission N:" headline
on each mission's first practice screen still carries its original day number (cosmetic, off by one
vs the new display number for missions 2–30); and day5/day13 are two similar restaurant lessons —
next sprint could differentiate or merge them, and add the real "Fast Replies" speed mission.

---

## Sprint — Home Experience & Core UX (2026-07-09)

UX-only sprint making READY feel like a product, not "just a Bootcamp." No engine/schema/
pipeline/mission-logic/progress/content changes; all controls reuse their existing stores.

- **Home is now the real entry point.** Below the (unchanged) language strip: a welcoming header,
  a **Quick Settings** card with **Theme** (Day/Night) and the **Speech Speed** slider — both
  reusing the exact same appStore/TTS source of truth (no duplicate state) — then four large
  **action cards** that are the app's primary navigation: 🗣️ Common Situations → Bootcamp,
  📖 Learn New Words → Core (Words), 💬 Core Phrases → Core (Phrases), 🎬 Videos → the new Videos
  experience. **Continue** is preserved but demoted to a quieter secondary card lower down.
- **Videos experience** (`features/videos/Videos.tsx`) — not a list: plays a random available
  mission video; when it ends (or the learner taps "I finished watching") a popup asks *"Did you
  understand everything?"* → **Yes** loads another random video (excluding ones seen this session),
  **I'd like to practice** opens the exact **Mission Hub** that owns the video (`startDay` → hub,
  unchanged). Honest empty state when no/again-no videos exist. Only Mission 2 ships a video today,
  so the practical flow is: watch → Yes → "that's every video for now". Reuses the existing
  `VideoPlayer` (now exported, with an added optional `onEnded`).
- **Core is a two-layer knowledge center** (Task 3): a grid of **category cards** (📖 Phrases ·
  📝 Words · ❓ Common Questions · 🚨 Emergency · 🧩 Patterns · ⭐ Favorites) → the existing tabbed
  page (top tabs + content) opened on the chosen category, with a back button to the cards. The
  chosen category lives in `appStore.coreCategory` so Home's cards deep-link straight into a
  category and the Core bottom-nav tab resets to the card grid. Only Core Phrases has content;
  the rest stay honest "coming soon". Core content itself is unchanged.
- **Profile** now defers Theme + Speech Speed to Home (single source of truth, surfaced where
  they're used most); Profile keeps Language, Audio and the honest "coming soon" rows.
- **Bottom navigation, Mission Hub, Practice, Transcript, Victory, progress, offline/PWA — all
  unchanged.** New `videos` view is a focused screen (no bottom nav) with a back-to-Home button.

Verification: typecheck 0 · lint clean · **281 tests** · production build (13 precache entries) ·
SMOKE PASS. Light polish only (staggered card entrances via the existing animation). Follow-ups:
Videos becomes richer as more mission videos ship; Core's non-Phrases categories await content.

---

## Sprint — Pareto UX & Learning Experience (2026-07-11)

UX + reusable-infrastructure sprint. No engine/schema/pipeline/pedagogy/Mongo changes; **no
Bootcamp mission content changed** (`gen:conversations` produces zero diff). All controls reuse
their existing stores; new UI is composable and content-agnostic.

- **Dialogue Integrity Audit (P0).** New `scripts/audit-dialogues.ts` walks every mission's happy
  path and flags any `correct: false` choice that routes into the happy path (NPC "continues as if
  correct") or shares a target with a correct sibling. **Result: 0 blockers** — all 13 wrong-answer
  branches across the 30 missions already route to dedicated recovery beats that acknowledge the
  wrong pick; the runtime (`DialogueStep`) routes strictly by `choice.next`. The reported
  "NPC ignores wrong answer" perception traced to the *absence of wrong-answer feedback*, fixed by
  Tasks 4–5. Locked in with **30 new regression tests** (one per mission) so it can never regress.
- **Resume Mission dialog (P0).** Entering a started-but-not-completed mission now asks *"Continue
  your practice?"* → Continue where I left off · Start from the beginning. Restart calls the new
  `restartDay()` which resets **only that mission's step index** — never completion, receipts,
  review events, or any other mission. Fresh missions start immediately; completed ones keep
  Practice-Again. New reusable `shared/ui/Modal.tsx` (generalizes the Videos popup pattern).
- **One-screen listening (P0).** `ToolStep` no longer gates the reveal behind a manual "tap when
  ready" (the gap testers read as a freeze). A play button + "Listening…" transforms *in place* the
  instant playback finishes (speak() resolves) into sentence + translation + Replay + Continue.
- **Global feedback system (P1).** ONE reusable system: `shared/audio/sfx.ts` (synthesized WebAudio
  chime/error tones — no assets, fully offline), `haptics.error()`, `shared/ui/feedbackCue.ts`
  (`feedbackCorrect/Wrong/feedback(ok)`), `shared/ui/Feedback.tsx` (two-polarity burst), and
  `.fx-correct`/`.fx-wrong` motion + glow/shake in CSS. Wired through the shared `AnsweredView`
  (Quiz + Replies), `DialogueStep`, and `AmbushStep` — success/failure now feels identical everywhere.
- **Redesigned wrong-answer experience (P1).** `AnsweredView` wrong state now shows ❌ Not quite →
  Your answer (struck-through) → The right answer → a one-line **Why?** → **Try Again · Continue**
  (never auto-advances). Correct state trimmed to a lean celebration (removed the textbook filler).
- **Pareto victory screen (P1).** Confetti + "{Mission} completed!" + three large action cards
  (Watch Conversation · Open Transcript · Practice Again). The evidence wall is gone from the
  default view — collapsed behind a tiny **"What did I learn?"** toggle (skill · mastered phrases ·
  receipts). Celebrates achievement, not reading.
- **Reading trimmed (P1).** Removed the "no rush / jot it in your notebook" and verbose why-lines
  from answer feedback and the victory paragraph. Mission-intro copy (behind each mission's CTA) is
  intentional content and left to native review, not chrome.
- **Learning-game infrastructure (P2).** New `features/games/` — generic `GameWord`/`GameWordSource`
  types, demo data (`mockWords.ts`), **Picture Quiz** (word → 4 emoji, generic over any word list),
  and **Swipe Recall** (emoji card, press-&-hold reveal, swipe/buttons) over a **pure, unit-tested
  re-queue engine** (`swipeRecall/engine.ts`, 6 tests) where unknown cards return after ~10–15
  others — the exact seam a real SRS scheduler plugs into later. Both reuse the global feedback
  system. Kept **unmounted from pilot nav** (English pilot stays honest) — ready to mount on Core 1500.

Verification: typecheck 0 · lint clean · **318 tests** (was 281: +30 dialogue-integrity, +6 swipe
engine, +1) · production build (13 precache entries) · SMOKE PASS · dialogue audit 0 blockers ·
`gen:conversations` zero diff. Follow-ups: mount the two games when Core 1500 ships; consider a
per-item "why" for missions lacking tips; native-Hebrew review of mission-intro copy.

### Follow-up — pedagogical believability pass (same sprint)

The first audit was structural (no `correct:false` choice silently rejoins the happy path — 0
blockers). This pass experienced every conversation as a beginner and hunted the subtler bug the
founder flagged: an answer that *feels* consequence-free. New `scripts/audit-choices.ts` dumps every
choice node with the NPC prompt and the reaction each option produces — the review surface for the
**alternate-correct** branches the auto-generated conversations doc never shows (which is exactly
why these slipped through).

- **Mission 8 (the founder's Example 1) — fixed.** "What's the wifi password?" and "Is breakfast
  included?" both routed to the *same* breakfast answer — the receptionist ignored the wifi
  question. The wifi choice now routes to its own line ("The wifi code is on your key card…"). The
  NPC never answers a question you didn't ask.
- **Mission 9 — fixed.** "It's a bit expensive" was ignored (NPC rang you up regardless). It now
  gets an acknowledging beat ("it's already twenty percent off — best price I can do") before
  closing. The objection changes what happens.
- **Every wrong dialogue pick now MATTERS (the founder's Example 2).** In `DialogueStep`, a genuine
  wrong pick (`correct:false`) no longer flashes the correction and moves on — it **pauses on a
  "❌ Not quite" card** (with the error cue) and requires a tap before the NPC's recovery beat plays.
  Mission 1's coaching mode is untouched ("never right/wrong", no error buzz).
- **Cold/checkpoint missions (10, 18, 24, 28–30) intentionally left as-is:** their rushed NPC blows
  past a recovery tool by design (real high-pressure moments); documented, not "fixed" (changing
  them would lengthen and dilute the cold-integration intent).

Locked with **2 new believability tests** (Missions 8 & 9). Verification: typecheck 0 · lint clean ·
**320 tests** · build (13 precache) · SMOKE PASS · structural audit 0 blockers. Remaining for future
review: the AI-drafted Hebrew of the new recovery lines; whether cold missions should offer a brief
"repeat" beat for recovery tools.

---

## Sprint — Core 100 Activation + Full-Context Wrong-Answer (2026-07-11)

Two goals: (A/B) ship the first **real** 100 Core Words through the canonical pipeline and turn on
Core Words + both emoji games; (C) give wrong-answer feedback the full learning context. No Bootcamp
mission content changed (`gen:conversations` zero diff); no bottom-nav change; offline preserved.

- **Core 100 corpus (concept-first).** New authored source `content/core-en/pilot100.ts` (100
  emoji-representable, travel-valuable words — balanced across 13 categories) → pure transforms in
  `corpus.ts` → `build-core-en.ts` emits the canonical `content/concepts/core-en.yaml`
  (ConceptSchema, seeded to Mongo by the existing `seedConcepts`, idempotent) **and** the offline app
  pack `apps/web/public/content/core-en.v1.json` (PWA-precached). The `Concept` schema gained
  additive optional visual fields (`emoji`, `iconEligible`, `visualConfidence`, `rank`, `example`);
  the Mongoose model mirrors them. Hebrew is human-authored, `ai_reviewed` (honest — pending native).
  Methodology + expansion path in **[CORE-100.md](./CORE-100.md)**.
- **Core Words activated.** The Core "Words" category is live (was Coming Soon): `CoreWords.tsx`
  loads the real pack (`shared/content/coreWords.ts`, offline-first) and offers one screen with three
  modes — **Browse** (grouped by category, emoji + word + Hebrew, tap to hear) · **Picture Quiz** ·
  **Swipe Recall**. Reuses the existing Core two-layer navigation; bottom nav untouched.
- **Picture Quiz** on the real source: word → four emoji (deduped distractors, pure `rounds.ts`),
  shared full-context feedback, **no auto-advance**, records a `flashRecall` review event.
- **Swipe Recall** on the real source: persistent "press and hold to reveal" helper, **~0.5 s** hold
  with a fill indicator, release hides, physical-direction swipe (RTL-safe) + mirrored buttons, the
  pure re-queue engine (unknown returns after ~10–15 cards), records a `swipe` review event.
- **Full-context wrong answer (Part C).** New reusable `AnswerFeedback` + pure `answerContext.ts`
  builders now power every exercise (quiz · expected-reply · dialogue · ambush · Picture Quiz). The
  wrong state restores the lost connection: **What you heard** (original prompt + translation +
  replay) → **Your answer** → **What you should answer** (+ translation + replay) → **Why** → Try
  again / Continue (never auto-advances). Fixes the Money & Numbers case ("That comes to fifteen
  fifty…" is shown, so "Fifteen fifty." makes sense). Correct state stays fast.
- **Validation & tests (Part D).** `validatePilot` gates the corpus (exactly 100, unique ids/ranks/
  emoji, required fields) and fails the build on violation. **+17 tests** (corpus 7, Picture-Quiz
  rounds 4, swipe engine +2, answer-context 4 incl. the Money regression). Seed idempotency proven in
  the server suite: first seed inserted 135 concepts, second inserted **0**.

Verification: typecheck 0 · lint clean · **337 tests** (21 files) · production build (**15 precache**
entries incl. `core-en.v1.json`) · SMOKE PASS · dialogue audit 0 blockers · `gen:conversations` zero
diff. Known: Hebrew pending native review; TTS audio (no per-word recordings yet); `npm run pipeline`
still reports **pre-existing** orphan warnings for `missions-core.yaml` phrase concepts (unrelated to
this sprint; the seed path is unaffected). es/fr/it/ar realizations intentionally deferred.

---

## Sprint — Beta Polish (games) + Expression Research (2026-07-11)

Final UX polish before the Core Corpus project. No new systems; no Concept-Layer / Bootcamp / review
behavior changes. Both games stay content-agnostic (Core 100 → 500 → 1500 with zero changes).

- **Picture Quiz is a real game session.** New pure `buildSession(words, size)` (in `rounds.ts`)
  draws a randomized, **no-repeat** set of `size` concepts (default `DEFAULT_SESSION_SIZE`, clamped
  to what's available — never hardcoded at call sites). The component runs Question *i/N* with a
  progress counter → shared full-context feedback (no auto-advance) → review event per answer →
  **Victory** with **Play Again** (fresh session) / **Back to Core Words**. +4 session tests.
- **Swipe Recall feels like Tinder.** The card now **follows the finger** with a live rotate, a
  green/red like-nope stamp whose opacity tracks the drag, **springs back** under threshold and
  **flies off-screen** when committed; the next card animates in. Drag runs through **direct GPU
  `translate3d`+rotate on a ref (no React re-render per move → 60 FPS, no reflow)**; `touch-action:
  none` + `will-change: transform`. Press-and-hold-to-reveal, RTL-safe physical-direction semantics,
  the pure re-queue engine, and review events are unchanged. Buttons still mirror the swipes.
- **Pareto Expression Research** (**[EXPRESSION-RESEARCH.md](./EXPRESSION-RESEARCH.md)**) — a
  report-only audit scoring conversational-glue candidates against the "1 of 30 missions" bar.
  Finding: the winners are short reactive replies (*Sounds good · No worries · That's fine · Of
  course · It's up to you · Never mind · I'm not sure*) + hear-first (*Here you go · Go ahead · Take
  your time*); idioms (*Fingers crossed*, *I had to pinch myself*, …) are rejected. Recommendation
  (future sprint): extend Mission 23 (Small Talk) + add *Never mind* to the Recovery Toolkit — **no
  new mission, no content changed this sprint.**

Verification: typecheck 0 · lint clean · **341 tests** (21 files, +4 session tests) · production
build (15 precache) · SMOKE PASS. Both games shipped through the existing `CoreWords` entry (bottom
nav unchanged). Remaining: haptics/animation feel is best judged on a real device; expression
shortlist awaits native review before any content work.

## Sprint — Core Corpus (Core 500, multilingual foundation) (2026-07-11)

READY's first production corpus: **500 language-independent concepts** replacing the 100-word
pilot, built so that **adding a language is content-only** (the sprint's success criterion).

- **New `content/core-corpus/`** (retires `content/core-en/` builders): authored rows in
  `data/*.ts` (25-category taxonomy) → pure `corpus.ts` (validation · ROL · ranking · realization)
  → `build-core.ts` emits `content/concepts/core-corpus.yaml` (seeded to Mongo idempotently) and
  **one offline pack per declared language** (`core-{lang}.v1.json`, PWA-precached).
- **The Core 100 migrated verbatim** (same slugs/ids/emoji/examples) — no Mongo churn, no orphaned
  review events, no progress reset. `exit`/`where` graduated from `samples.yaml` to the corpus.
- **Two-sided scoring**: every concept carries `s: [freq, comm(say), recog(hear), coverage,
  travel]` + RoF + layer + pos; the schema gained additive optional fields (`pos`, `commScore`,
  `recogScore`, `imageEligible`, `aliases`, `relatedConcepts`, `oppositeConcepts`) and the Mongo
  ConceptModel mirrors them. Selection followed CORPUS-METHODOLOGY v2 (Never-Teach enforced; no
  duplicate of Bootcamp-owned meanings like *thank you / sorry / how much*).
- **Validation gates fail the build** on: wrong total (500) · duplicate slug/surface/emoji ·
  missing gloss/example/scores · invalid category/layer/RoF · broken related/opposite refs ·
  emoji without visual confidence · undeclared/incomplete languages · **cross-file concept-id
  duplicates** across all `content/concepts/*.yaml` (seed integrity).
- **Web**: `loadCoreWords(lang)` + `speak(word, learningLang)` are language-parameterized; pack
  rows have optional emoji — games consume exactly the **218 icon-eligible** words (unique emoji =
  distractor safety); Browse shows all 500 grouped by category. Games/components unchanged.
- **French readiness proven by test**: `core-corpus.test.ts` builds a fake-language pack through
  the production functions; language completeness is a hard validator error. See
  **[CORE-CORPUS.md](./CORE-CORPUS.md)** (philosophy · methodology · how to add concepts/languages).

Verification: typecheck 0 · lint clean · **347 tests** (21 files; 13 new corpus gates; schema
sample tests updated) · pipeline + seed green (Mongo idempotent upsert of all 500) · production
build (15 precache, en pack ~205 KB) · SMOKE PASS. Honest status: Hebrew glosses + realizations
ship `ai_reviewed` pending native review; scores are expert estimates pending the telemetry flywheel.

## Mission 09 final visual integration — 2026-11-02

Mission 09 now uses 13 canonical semantic images, 2 prop images and 2 supplemental scenes, shared across EN/ES/FR. One continuous store environment replaces the cell-map presentation; four equivalent hit areas retain semantic answer IDs. The ordered S/M/L/XL ladder marks M as current, discounts remain equal text tiles, and Shopping Journey retains its compact grid and reveal timing. Approved dialogue and all 33 interactions are unchanged. Optional talk/receipt images and the opt-in `shopping-store` presentation leave other missions unchanged. See [the visual report](MISSION09_VISUAL_REPORT.md) for validation and asset inventory.

## Mission 10 — Arrival Day, adaptive checkpoint — 2026-11-02

Mission 10 (CHECKPOINT: Arrival Day) is now an ADAPTIVE checkpoint: retrieve first → repair only what
fails → retrieve again in context. One new step kind, `checkpoint`, runs a pure, data-driven state
machine (`features/bootcamp/checkpoint.ts`): DIAGNOSTIC (the whole day: 🛂 border → 🚕 taxi → 🏨 hotel,
14 interactions, nothing taught first; a miss gets one quiet beat — line, meaning, audio — and is
recorded by CONCEPT) → QUICK FIX (only the missed concepts; one supported retry; skipped entirely on
zero misses) → ONE-TAKE (the whole day, no help) → FINAL REPAIR (a card + one retrieval per one-take
miss, until the queue is empty) → 🌍 ARRIVAL DAY COMPLETE. 16 concepts (11 production, 5 comprehension
captures: fare €15 + traffic, room 204 + floor 2, breakfast 7–10, never on screen before their line).
Mastery = every concept answered right at least once with its answer not on screen — no score.
State is plain JSON, saved per mission by the store (`ready.bootcamp.checkpoint.v1.<lang>`), so the
video overlay, leaving and reloading resume exactly; restart / a fresh entry / completion clear it.
Content: `core/arrivalDay.ts` (locked EN/ES/FR dialogue; learner lines are Missions 06–08's sentences,
same id and wording; recovery beats and the elevator ambush removed). Checkpoint-only transparent
recombination: `checkpointAudit.ts` (`learnedBefore` / `unprepared*` unchanged). No new artwork:
M07's road pictures, M08's elevator panel, figures as UI. Strong learner: 28 interactions; gaps add
only their repairs. Tests: `mission10.test.ts` (71); Missions 01–09 and 11–30 byte-for-byte unchanged.

### Mission 10 refinement — concealed one-take, interleaved repairs — 2026-11-02

One-take learner lines are concealed: cue + audio + "מה היית אומר?" → "הצג אפשרויות" reveals the same
three options (revealing grades and records nothing; persisted as `optionsShown`). Captures and the
diagnostic are unchanged. A quick fix or final repair of 2+ concepts shows every answer first, then
retrieves each in day order; a single concept keeps the compact flow. Queues, mastery and counts
unchanged. `mission10.test.ts`: 83 tests.

### Conversations: answer choices no longer wait for the audio — 2026-11-03

Root cause: `DialogueStep` moved from the other person's line to the learner's choices only after
`speak()` resolved `'ended'` (+700 ms); on engines that never fire `onend` (desktop Chrome) that was
the 4 s+ length-based safety timer — an empty, frozen-looking screen. Now (`dialogueBeat.ts`) when the
learner answers next, the choices appear with the line and the audio plays alongside; answering
mid-line supersedes it (`speak()` cancels the current utterance), so nothing overlaps. Lines with
nothing to answer after them still wait. Every mission's conversations, EN/ES/FR. Intentional reveals
(Mission 10 one-take "show options", information gaps, the key-sentence listen card) unchanged.

## Mission 11 — Small Talk & Recommendations, full learning flow — 2026-11-03

Mission 11 is rebuilt around its LOCKED EN/ES/FR conversation (unchanged wording) as conversational
RHYTHM: Connect → Share (answer + bounce the question back) → Ask (the learner's own initiative after
"the food here is wonderful") → Close. Journey: `practiceSmallTalk.ts` (`m11Steps`), wired through the
spec (`core/smallTalk.ts`, new optional `facts` / `image` on `MissionSpec`). Briefing = the brief's
Hebrew line + traveller card (🇮🇱 Israel · 🧳 First visit) — nothing about the local, the food or the tip.
Each beat: whole-line cards with their meaning → answered. Partial prior learning: "I'm from Israel." and
"Yes, it's my first time here." (Mission 01, verified by `learnedBefore(lang, 11)`) are ♻️ review cards;
"How about you?" gets its own card; the request builder keeps the prior "Can you" apart from the new
"recommend a place". Mama Rosa / the Old Town first appear on the recommendation card; the Local Tip
("📍 Local tip: ?") fills only after the capture (place, then area; later one combined tap). Then the
local's goodbye by ear → supported
conversation (flow stages + tip card on screen) → the conversation (each turn a real decision; a miss is
re-asked slowly) → no help (natural speed) → video (none recorded yet: safely skipped) → final →
💬 SMALL TALK COMPLETE · 📍 LOCAL TIP FOUND: Mama Rosa · Old Town. 32 interactions. Removed: the
"repeat" recovery tool, the alternative answers, the quiz/tools/review/speed-chain shape and the
unrelated "How long are you here for?". Coverage: `mission11Coverage.ts` (24 chunks, all covered), now
also feeding `learnedBefore` for later missions. Artwork: 11 slots + 2 result props, emoji
PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION11_ASSET_MANIFEST.md`. Tests:
`mission11.test.ts` (61); Missions 01–10 and 12–30 byte-for-byte unchanged (the old "11–30" pins now
pin 12–30).

### Mission 11 cleanup — invented line removed — 2026-11-03

"You should try the old town." (`reply.talk.you-should-try`) was not part of the locked conversation; it
had been kept only so that Mission 24's "You should take the boat tour." would count as recombination.
Removed from Mission 11 entirely (items, the by-ear drill, generated docs). The by-ear drill is now one
listening check on the local's goodbye (its other meanings are the local's own lines): 32 interactions.
Rule: a later mission's need never justifies inserting language into an earlier one. Mission 24 is
unchanged; "should" (devriez / debería) is not verified prior learning before it in any language, and its
strict vocabulary test now records that gap explicitly (FR devriez, ES debería; EN "should" is met only
in Mission 15's dialogue, which does not count as teaching) until Mission 24's design pass teaches it.
`mission11.test.ts`: 66 tests (incl. the canonical transcript, byte-identical to before the rebuild).

## Mission 12 — Time & Plans, full learning flow — 2026-11-05

Mission 12 is rebuilt around its LOCKED EN/ES/FR conversation (transcript byte-identical to before) as
MAKING PLANS, not clock vocabulary: "We made plans for tonight and tomorrow." Journey:
`practiceTimePlans.ts` (`m12Steps`), wired through the spec (`core/timePlans.ts`). Briefing = the brief's
Hebrew line + the traveller's own availability (☀️ this morning open · 🌙 tonight free · 🌅 tomorrow free)
— nothing the friend will propose. New deterministic UI, rendered by `HotelStaySummary.tsx`
(`splitTimeBoard`): the **Time Strip** (Now · this morning → later → tonight → tomorrow morning; the
current period highlighted; never a fact) and the **live planner** (Tonight: Plan ? / Time ? ‖ Tomorrow:
Plan ? / Meet ?), filled only after the line that reveals each fact: dinner · centre after the
invitation, 20:00 after "At eight" (captured as plain 18:00 / 20:00 / 22:00, no clock), the beach after
the tomorrow-morning line, "leaving early" (no hour) after "we leave early", and "Meet here · 07:00" only
after the LEARNER says "Let's meet here at seven" (their plan, not news). Prime intros now go through
`HotelStaySummary` too (plain text renders exactly as before). Teach once, then transfer: "I'm free
tonight." has a card; "Yes, I'm free tomorrow." has none — it is retrieved against "I'm free tonight";
"What are you doing tomorrow?" is shown beside the friend's own today / tonight questions, then one
swap. One builder: "No problem. / Let's meet / here / at seven." in each language's own chunks (new item
`phrase.time.no-problem-meet` = the locked line). Then the supported conversation (strip + planner) →
the conversation (each turn a real decision; a miss is re-asked slowly) → no help → video (none
recorded: safely skipped) → final ("close your plans") → 📅 PLANS MADE. 32 interactions. Removed: the
"repeat" recovery tool, the alternative "When?", the old review/speed shape and the invented "At ten" /
"At five" times. Prior learning (`learnedBefore(lang, 12)`): numbers, here, centre, eat, come, do you
want, great, perfect; "No problem" (EN/FR only) and "It's very good" (EN/FR) are partial prior. Sentence
ids reused by the Everyday checkpoint are unchanged. Coverage: `mission12Coverage.ts` (26 chunks, all
covered), feeding `learnedBefore` for later missions. Artwork: 14 slots + 1 result prop, emoji
PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION12_ASSET_MANIFEST.md`. Tests:
`mission12.test.ts` (72); Missions 01–11 and 13–30 byte-for-byte unchanged (the old "12–30" pins now pin
13–30).

## Mission 13 — Home, Family & Daily Routine, full learning flow — 2026-11-06

Mission 13 is rebuilt around its LOCKED EN/ES/FR conversation (transcript byte-identical to before) as ONE
home visit — no rooms or family list, no "going to" grammar. Journey: `practiceHomeFamily.ts` (`m13Steps`),
wired through the spec (`core/homeFamily.ts`). Briefing = the brief's Hebrew line only (no mother, kitchen,
grandmother, tiredness or sleep). The **Home Visit board** (Home: Room ? / Family ? ‖ My evening: Dinner ? /
Feeling ? / Next ?) fills only when the visit reveals it: the living room after the friend's line, mother →
kitchen after the friend says it (captured on semantic room tiles — ids `living-room` / `kitchen`, app-language
captions, shuffled), and dinner → grandmother's, tired, next → home → sleep only after the LEARNER says them.
The **evening route** (🧭 Now: Friend's home → Home · rest → Dinner at grandmother's → Sleep) appears once the
learner says they are going home. The board parser in `HotelStaySummary.tsx` now takes any number of rows per
column and a 🧭 route (Mission 12's planner parses exactly as before). Learner initiative: the sofa and family
questions follow statements, never questions. The one builder is the polite decline (Thanks, but / I'm going to
eat / at my grandmother's — each language's own chunks; new item `phrase.home.thanks-but-grandmothers` = the
locked line). A **Flex Round** (2 interactions: "My mother is in the living room." by ear; after dinner → "I'm
going to sleep.") recombines only words Mission 13 taught and is marked `transferOnly` (new optional step field):
`teachingEncounters` and coverage `encounters` skip it, so it never becomes prior learning, coverage or a course
sentence. Then the supported visit → the conversation (real decisions; a miss is re-asked slowly; the recovery
tool is gone) → no help → video (none recorded: safe skip) → final → 🏠 HOME VISIT COMPLETE. 34 interactions.
Prior learning (`learnedBefore(lang, 13)`): Thanks, "Where is", "I'm going" (EN) / je vais / voy a, eat, with us.
Sentence ids reused by the Everyday checkpoint are unchanged. Coverage: `mission13Coverage.ts` (27 chunks, all
covered, identical with or without the Flex Round). Artwork: 12 slots + 1 result prop, emoji PLACEHOLDERS —
VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION13_ASSET_MANIFEST.md`. Tests: `mission13.test.ts` (68);
Missions 01–12 and 14–30 byte-for-byte unchanged (the old "13–30" pins now pin 14–30).

**Word senses (2026-11-06 fix): same form ≠ same meaning.** Prior learning used to compare bare surface forms,
so French "cuisine" (food, Mission 11: "la cuisine ici est excellente") counted as prior for Mission 13's
"dans la cuisine" (the kitchen). `priorLearning.ts` now has a small sense registry (`WORD_SENSES`: form →
senses, each recognised by cue chunks of its line). A registered form is tracked as `form#sense`
(`cuisine#food`, `cuisine#kitchen`) by `senseWords`, `learnedBefore` (words and `knowsChunk`) and
`unpreparedWords(day, prior, lang)`; a line that decides no sense (`#?`) never counts as learned and is always
flagged. Same form + same meaning is still prior; same form + another meaning is NEW. French kitchen "cuisine"
is now taught by Mission 13's own mother → kitchen card; it is prior from Mission 14 on. Tests: Mission 13 76.

**Mission 14 — Restaurant Meal (registry key 4), 2026-11-09.** One ordinary sit-down meal, deliberately SHORT
(26 interactions: 5 teaching · 5 Waiter Signals · 1 Flex · 5 supported · 5 no help · 5 final). The locked
dialogue is unchanged word for word (transcript fingerprint identical); the tree changed on purpose: every turn
is a real decision (a miss is re-asked slowly), the pasta and "one moment" branches are gone, and the door keeps
its one recovery move ("I don't understand" → "A table? For how many people?" — the only Core turn where it is
met; Mission 28's word audit relies on it). Journey (`practiceRestaurant.ts`, shared by EN / ES / FR): briefing
(two of you, no reservation, chicken without onions, water) → door cards + "a table for two" → table cards ("Are
you ready to order?" = the waiter wants your food order) + the ONE builder (I'll have → the chicken, → without
onions, please.) → drink cards + water → "Anything else?" → "That's all, thanks." (Mission 03's own sentence
`phrase.coffee.thats-all`: used, never re-taught) → "Coming right up!" → ⏳ Later… → "Is everything okay?" →
"Yes, that was delicious! The bill, please." → WAITER SIGNALS (one fast board: what does the waiter want now?
table / food / drink / more / meal check) → FLEX (transferOnly, one round: "a table for four" by ear — "four"
is verified prior learning, "three" is not) → supported meal → conversation → no help → video (EN / FR exist, ES
safe skip) → final → 🍽️ MEAL COMPLETE. The **Restaurant Ticket** (Table / Main / Change ‖ Drink / Order / Bill)
fills only when the learner has said each fact; "Later…" is a scene cue only (app-language note + `mealPhase`
eating → bill), never spoken, never a sentence, never prior learning or coverage. Coverage:
`mission14Coverage.ts` (26 chunks: covered here, verified prior, or context-only waiter lines with nothing to
answer). New sentence `phrase.rest.chicken-no-onions` (the builder's exact line). The board parser treats a row
ending " —" as not yet known. The companion's first visual-board hint for this mission is the waiter's intent
(`MISSION_GAME_INTRO`), not "hear the price". Artwork: 10 slots + 1 prop, emoji PLACEHOLDERS — VISUAL
PRODUCTION REQUIRED (Astra pass): `MISSION14_ASSET_MANIFEST.md`. Tests: `mission14.test.ts` (71); Missions 01–13
and 15–30 byte-for-byte unchanged (the old "14–30" pins now pin 15–30).

**Mission 15 — Food Preferences & Allergies (registry key 13), 2026-11-09.** A deliberately SMALL survival mission
(20 interactions: 1 kitchen check · 4 "What do you do?" situations · 5 supported · 5 no help · 5 final; no Flex).
The locked dialogue is unchanged word for word (transcript fingerprint identical); the tree changed on purpose:
every turn is a real decision (a miss is re-asked slowly), the "Is this spicy?" branch and the repeat / slowly
recovery branches are gone, and a polite "Thank you!" to "Any other allergies…?" keeps its own follow-up ("…is
there anything else I should know?" — Mission 24's word audit relies on its "should"). Journey
(`practiceAllergies.ts`, shared by EN / ES / FR): briefing (the learner's own needs) → cards: "Are you ready to
order?" (Mission 14; in FR / ES the singular "prêt" / "listo" is new, so it is shown once as the allergy card's
context) + "I'm allergic to nuts." → "Any other allergies…?" + "I'm vegetarian." → the kitchen-check line, then
ONE comprehension board: what did the waiter say about the nuts? (not known yet — the kitchen will check) →
"Does it have dairy?" + the cream answer → "I'll tell the kitchen" / "I'll check with them and come right back"
→ WHAT DO YOU DO? (nuts → allergy, no meat → vegetarian, dairy → the question, onions → "Great. Without onions,
please.") → supported → conversation → no help → video (none recorded: safe skip) → final → 👨‍🍳 KITCHEN CHECK
SENT. "Without onions", "Great", please and "Thank you!" are verified prior: retrieved, never re-taught (no card,
no builder). **Safety:** the **Food Check** (My needs ‖ What the waiter said) fills only from the waiter's lines;
the nuts go from "?" to "Kitchen checking…" and STAY there — the state's nut status has no "safe" value, and no
copy, tile, receipt or result says safe. The board parser treats a row ending "…" as still pending. Six
off-scope sentences (is-spicy, not-spicy, contains-nuts, let-me-check, make-without, anything-else-allergic) are
archived in `retired.ts`; six whole waiter lines are new hear items. The companion's board hint is "Hear the waiter
— and tap what he really said." Coverage: `mission15Coverage.ts`. Artwork: 5 slots + 1 prop, emoji PLACEHOLDERS —
VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION15_ASSET_MANIFEST.md`. Tests: `mission15.test.ts` (61);
Missions 01–14 and 16–30 byte-for-byte unchanged (the old "15–30" pins now pin 16–30). The same release commits
the user's re-recorded videos en_1, en_2, en_3, en_6, en_7, fr_3, fr_5, fr_6 (verified H.264 / AAC, byte-exact).

**Optional exposure ≠ guaranteed learning (2026-11-09 fix).** Mission 15 keeps its optional branch (a polite
"Thank you!" → "…anything else I should know?"), but nothing the learner can skip counts any more: coverage
(`encounters`) counts only a conversation's guaranteed path (`cinematicTranscript`) — and only lines the learner
actually picks as retrieval — and the City-phase word audit (`practiceCity.test.ts`) counts only that path as
"met". `learnedBefore` already ignored conversations entirely, so "should" was never verified prior learning —
only that test-level "met" audit had leaned on the branch. "should" / "devriez" / "debería" is now NEW in Mission
24 (City & Conversation): one context card (`SceneSpec.prime`, a generic checkpoint option) shows "You should
take the boat tour." right before the chat that uses it — no grammar. Missions 01–23 and 25–30 byte-for-byte
unchanged; both locked dialogues unchanged. The same rule surfaced one recorded gap: French "celui(-là)" in
Mission 19's fast correction is met only in Mission 19's own optional branch (flagged in its test; the answer there
is "Can you repeat?").

**Mission 16 — Hobbies & Free Time (registry key 33), 2026-11-10.** SHORT, VISUAL, TRANSFER-DRIVEN: a reusable
preference system (ask what someone does for fun → love / like / don't like → usually + when → want to try → ask
back), not a hobby word list and no grammar (no like + -ing, want + infinitive or frequency adverbs). 22
interactions (10 teaching · 5 no help · 7 final) + the conversation, run ONCE (supported, translations on); no
Flex, no builder, no review deck. The locked dialogue is unchanged word for word (transcript fingerprint
identical); the tree changed on purpose: the "what-mean" recovery branch is gone and every turn is a real decision
(a miss is re-asked slowly). Journey (`practiceHobbies.ts`, shared by EN / ES / FR; the spec is still
`core/hobbies.ts`): briefing (the learner's own preferences, the brief's Hebrew) → whole-line cards for each
function → **SORT YOUR HOBBIES**, the one game: five moments, one per hobby, each identical (the hobby's picture
above four category tiles LOVE / LIKE / DON'T LIKE / WANT TO TRY; the learner HEARS their own line and places the
hobby) → a Morning / Afternoon / Evening time choice for "I usually draw in the evening" → one "too" reply → the
diving school (comprehension card) → **"Do you like diving?" with NO card** — built from the friend's "Do you
like ___?" (asked three times) and "diving" (coverage: `M16_TRANSFER`) → the plan (one check: tomorrow) → the
conversation → no help (love · when · don't like · want to try · ask back) → video (none recorded: safe skip) →
final (ask · love · like · when · don't like · want to try · ask back) → 🎯 FREE TIME MATCH. **My Free Time** (a
two-column board: yours ‖ your friend's, plus the plan route) starts empty and fills only as the mission
reveals it: your hobbies when YOU place them, Drawing → Evening after the time choice, the friend's facts when
the friend says them; serialisable state `freeTimeState` (hobbyPreferences love / like / dislike / wantToTry,
drawingTime, friend, divingSchoolKnown, tomorrowPlan). Verified prior (`learnedBefore(lang, 16)`): Hi, Yes, No,
Great, Nice, "I like", and "Do you like" in English. One generic addition: `VisualMatchRound.picture` (what a round
is about, drawn above the tiles, never an answer). Learner sentence ids unchanged (the Everyday checkpoint's two
reuses intact); the friend's lines are whole-line hear items (four ids kept with their whole line, four new);
"Me neither!" alone is archived in `retired.ts`. Coverage: `mission16Coverage.ts`. Artwork: 7 slots (friends,
five hobbies with equal treatment, the diving school) + 1 prop, emoji PLACEHOLDERS — VISUAL PRODUCTION REQUIRED
(Astra pass): `MISSION16_ASSET_MANIFEST.md`. Tests: `mission16.test.ts` (65); Missions 01–15 and 17–30
byte-for-byte unchanged (the old "16–30" pins now pin 17–30).

**Mission 17 — Supermarket & Everyday Shopping (registry key 16), 2026-11-10.** A MINIMAL, VISUAL, FAST
supermarket sprint and the shortest teaching mission yet: 18 interactions (10 teaching · 3 no help · 5 final)
plus the conversation, run ONCE (supported). The locked dialogue is unchanged word for word (transcript
fingerprint identical); the tree changed on purpose: the "Do you have bread?" branch and the repeat / show-me
recovery branches are gone, and every turn is a real decision (a miss is re-asked slowly). Journey
(`practiceSupermarket.ts`, shared by EN / ES / FR; the day files keep the sentences and the dialogue): briefing
("buy milk", nothing to discover given away) → **Shelf Scan**: EXACTLY six essentials (milk, water, bread,
cheese, eggs, apples; bread is just "bread") on one word card, then three recognition rounds (hear the word, tap
the picture, three tiles each, no product the answer twice) → "Can I help you find something?" + "Where is the
milk?" → "Where is the bread / cheese?" (a `transferOnly` swap: never in the dialogue, never teaching or
coverage) → the **Aisle Finder** (deterministic tiles 1–3 × ⬅️ / ➡️: aisle 3, on the left) → a SILENT checkout
cue → "Is that everything?" + "Just this, thanks." → "Do you need a bag?" + "Could I get a bag?" → the card
(one cashier-signal board) → the conversation → no help (where is · just this · a bag) → video (none recorded:
safe skip) → final micro run (find → aisle → just this → bag → card) → 🛒 QUICK SHOP COMPLETE. The **🛒
Supermarket sprint** (🔎 Find → 📍 Locate → 🧾 Checkout → 🛍️ Bag → 💳 Pay) is a staged journey on the board;
"📍 Aisle 3 ⬅️" appears only after the assistant says it. Serialisable `sprintState` (productsSeen, milkFound,
aisleKnown, checkoutReached, bagRequested, paymentDone, phase; no cart). "Thank you!" is the toolkit's: prior,
no card, no drill. No prices, no payment methods, no receipt, no Flex, no builder, no grammar. Generic
additions: `transferOnly` on swap steps (skipped by teaching and coverage like the other transfer checks) and
the sprint as a third staged journey in the board renderer. "Over there, on the left." and "Sorry, we're sold
out." are archived; "Do you have bread?" stays an (untaught) Mission 17 sentence only because the Everyday
checkpoint reuses it as a wrong option. The old `practiceEveryday.ts` (Mission 17's previous flow) is removed.
Coverage: `mission17Coverage.ts` (+ the six essentials as recognition concepts). Artwork: 9 slots + 1 prop, emoji
PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION17_ASSET_MANIFEST.md`. Tests:
`mission17.test.ts` (63); Missions 01–16 and 18–30 byte-for-byte unchanged (the old "17–30" pins now pin 18–30).

**Mission 18 — CHECKPOINT: Everyday Day (registry key 17), 2026-11-10.** Rebuilt as a SAMPLED adaptive
checkpoint — try first, teach only after failure — on the Mission 10 engine (`checkpoint.ts`) with opt-in
`adaptive` rules, so Mission 10 behaves exactly as before. **Quick scan:** six core probes (coffee order,
preference, plan & time, find an item, the bag, the restaurant order), nothing taught first; each line is
recalled before its options are shown, and "💡 Help" shows a hint and marks the answer ASSISTED; a miss is
noted, not shown. **Quick fix:** only the misses — one card, one retry each (REPAIRED or UNRESOLVED, never a
loop); zero misses → zero quick fix. **One-take day:** ☕ Morning → 👋 Plans → 🛒 Supermarket → 🍽️ Dinner, the
four locked scenes once (15 learner lines + 2 comprehension captures: aisle 3 / left, the card); a first miss
is re-asked slowly, a second shows the line and gives one supported pick — the day goes on. "At the checkout…"
and "Later…" are silent `sceneCue`s on their turns (text, never speech; no sentence, concept or interaction).
**Final repair:** at most two of the one-take's misses, by survival priority (restaurant order → supermarket →
paying → plans → preferences), once each. **Report:** a deterministic `checkpointReport` from the attempt log
(so a restore reads the same): 🟢 READY (0 core needing review · ≥ 4 independent probes · ≤ 1 core line
shown in the one-take) · 🔴 REVIEW NEEDED (2+ core needing review) · 🟡 ALMOST READY otherwise; five rows
(Order & pay · Plans & time · Preferences · Shopping · Restaurant) say Independent / Needed help / Recovered /
Needs review — never a score. **No video:** the plan entry carries `video: false`, and the resolver then never
looks for a file. Prior-learning audit (`learnedBefore(lang, 18)`, per language): no unknown word anywhere;
learner lines are taught chunks except named compositions of verified parts ("Yes, I'm free tomorrow." in all
three; "I'm tired. I'm going home." in EN / FR). "three / trois / tres" is prior only through Mission 17's aisle
card — Mission 02 (its market conversation: five, two, eight) never taught it; no infrastructure bug. "Do you
have bread?" (never taught) left the checkpoint: "Where is the milk?" is the wrong option at the bag question;
the sentence stays an untaught Mission 17 item. New spec file `core/everydayDay.ts`. Tests: `mission18.test.ts`
(52); Missions 01–17 and 19–30 byte-for-byte unchanged (the old "18–30" pins now pin 19–30).

**Mission 19 — Public Transport: Catch Your Train (registry key 18), 2026-11-10.** One train journey, not a
transport vocabulary lesson: 20 interactions (8 teaching · 4 no help · 8 final) plus the conversation, run ONCE
(supported). The locked dialogue is unchanged word for word (transcript fingerprint identical); the tree changed
on purpose: the "When's the next one?" and repeat / slowly branches are gone, "Thank you!" no longer skips the
platform question, and every turn is a real decision (a line from another moment, re-asked slowly). Journey
(`practiceTransport.ts`, shared by EN / ES / FR; the day files keep the sentences and the dialogue): briefing
(the centre, the museum — nothing the station will say) → "Where are you headed?" + "One ticket to the centre,
please." (one whole line, one retrieval) → "Single or return?" + "Single, please." (a ➡️ one-way / ↔️ there-and-back
board, then the answer) → "€3 · every 10 min" (ONE combined fare board) → "Which platform?" → "Platform two.
Straight ahead." (the Platform Finder: six ordered tiles, platforms 1–3 × ⬆️ / ⬅️) → "Hop on" + "Does this stop at
the museum?" → "three stops" (the stops board, 🛑 1 · 2 · 3) → "your stop is next" (card only) → the conversation
→ no help (the four tools) → video (none recorded: safe skip) → the final ride (4 said · 4 understood: ticket,
single, fare, platform, find it, museum check, three stops, get off) → 🚆 RIDE COMPLETE. The **🚆 Your ride**
travel ticket is the two-column board (Destination · Ticket · Price · Every ‖ Platform · Museum · Get off), "?"
until a line has said it, plus a 🧭 route strip (Start → 1 → 2 → 🏛️) once the stop count is heard; reveal tests
pin that no fact appears before its line, in teaching and again in the final. Serialisable `rideState`. Prior
audit (verified, per language): 2 / 3 / 10 are prior everywhere (Missions 02, 17, 08 — "three" only through
Mission 17's aisle), "straight ahead / todo recto / tout droit" is prior (Mission 05), "Thank you!", "Hello" and
"the centre" are prior; ticket, platform, single, return, every, train and museum are not — and "airport" is not,
so there is no transfer round. French "prochain" is not prior (Mission 06 said "suivant"). "Thank you!" is the
toolkit's: no card, no drill. No transport deck, no other ticket type, no money drill, no Flex, no builder, no
grammar. Archived: "When's the next one?", "Platform two.", "Every ten minutes.", "Your stop is next." (the whole
staff lines replace the fragments). KNOWN GAP (flagged, not fixed — Missions 20–30 untouched): "It's three
stops." and "You're going the wrong way." stay untaught Mission 19 sentences because the City checkpoint
(Mission 24) reuses them; the old Mission 19 listening drill that taught "wrong way" is gone, so Mission 24's
speed correction now rests on a line no earlier mission teaches as guaranteed learning. Removed:
`practiceCity.ts` (the old Mission 19 flow). Coverage: `mission19Coverage.ts`, registered as prior for later
missions. Artwork: 6 slots + 1 prop, emoji PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass):
`MISSION19_ASSET_MANIFEST.md`. Tests: `mission19.test.ts` (66); Missions 01–18 and 20–30 byte-for-byte unchanged
(the old "19–30" pins now pin 20–30).

**Daily Goal — the global practice timer (`features/dailyGoal/`), 2026-11-17.** A small floating timer for the
whole app, owned by NO mission: mounted once at the app shell (`App.tsx`, outside the screen switch), so no
route, tab, mission, checkpoint or tool resets or pauses it. Tap "⏱ Daily goal" → pick 5 / 10 / 15 minutes →
it starts at once ("⏱ 4:21 / 10m", brand colour) → at the goal ~1 s of confetti (the app's own `.confetti`)
and it turns green "✓ 12:48" — and keeps counting. Never red, no streak, XP or score. Layers:
`dailyGoalTime.ts` (local-date key — the learner's LOCAL calendar day, never UTC; `M:SS` / `H:MM:SS`),
`dailyGoalStorage.ts` (the versioned record `ready.dailyGoal.v1` = `{ v, date, goalMinutes, activeMs,
celebratedForDate, updatedAt }`, validated on read — corrupt, foreign-version or impossible values fall back to a
clean day; `ready.dailyGoal.owner.v1` = the counting tab; per-tab `sessionStorage` flag
`ready.dailyGoal.session.v1`; behind interfaces so an account sync can replace localStorage later),
`dailyGoalEngine.ts` (the ONE place that decides what counts — no DOM, no React), `useDailyGoalTimer.ts` (the
page wiring + `useSyncExternalStore`, so the 1 s update re-renders the bubble only) and `DailyGoalTimer.tsx`
(bubble, panel, confetti; its own error boundary renders nothing on a crash). Active time is never a tick
counter: stored `activeMs` + (end − countingSince) for the one running interval, where `end` is now but never
later than 2 min after the last activity (pointerdown / keydown / touchstart / wheel / scroll on the document,
capture phase — mouse movement does not count) and never later than the last moment the page was seen alive (a
sleeping device or frozen tab is excluded: >10 s of silence). Counting needs a goal, today's session switched on,
a visible page, recent activity and being the counting tab (the last READY tab the learner used — another tab
stops at once via the `storage` event; never double-counts). Checkpoints every ~12 s plus a flush on hidden,
idle, pause, goal change, `pagehide`, day change. A refresh within 2 min continues the open session; a tab opened
later (or the same day, hours later) shows the stored time PAUSED and never starts by itself ("Resume"). At local
midnight: time, completion and celebration reset, the goal stays, nothing starts. Confetti once per day
(`celebratedForDate`), only in the tab that counted; `prefers-reduced-motion` → no confetti, just green ✓.
Placement: the inline-end bottom corner (bottom-right in English, bottom-left in Hebrew), 12 px from the edge
(24 px on desktop), floating just above whichever fixed bottom bar shares that corner — nav bar, an action zone's
CTA (measured from layout, so an entry animation can never leave it on the CTA), the reader transport — and in
the free corner beside a centred CTA on wide screens. z 85: above learning surfaces, below sheets / modals.
Tests: `dailyGoal.test.ts` (46). Real-Chrome QA (CDP, real taps / tabs / reloads, accelerated clock): a 44-check
click-through of every behaviour and a 54-screen placement matrix (360 / 390 / 430 × HE / EN) — never on a bar,
nothing under it at full scroll; at rest, scrolling content passes beneath it as it does beneath the fixed bars.

## UX simplification pass — Home · Situations · Basic words · Listening hub — 2026-11-18

**Why.** Real users did not immediately understand what to do. Every main screen now answers "where am I?" and
"what can I do here?" in about two seconds; the visual identity (cards, lavender, purple, mascot, bottom
navigation) is unchanged.

**Home.** READY ✈️ · "אני דובר: עברית · אני לומד: ספרדית" · ONE progress ("X% למידה") · four large choices —
🔤 מילים בסיסיות · 🎬 סיטואציות · 🎮 משחקים וסיפורים · 🎧 האזנה מהירה. Removed from Home: the readiness ring +
"X of 30 ready" + "X of N sentences practiced", the next-step card, the zero-start link, the Quick-review and
Quick-listen cards, the Free-learning promo, the "N situations left" line, the desktop greeting.

**Situations** (tab renamed from מסלול / Path; route id `bootcamp` unchanged). Title · "למדת X סיטואציות מתוך
30" + one bar · the buddy's one line by progress (0 / 1–25% / 26–50% / 51–75% / 76–99% / 100%) · Situation 1.
Gone from it: the readiness summary card, the subtitle, the phase headings ("יסודות" first), the "יסודות בשפה"
card, the first-visit Foundations pop-up (component removed), the "More practice" rows.

**Basic words** (new screen): the Foundation sheet, the sentence library (by topic), the words library, Start from
zero — the same surfaces and progress stores, moved off the Situations screen. **Games & stories** (Free
learning): the same seven tools; title matches its Home card, a Back, shorter copy, and Quick Review's door (only
once something was practiced). **Listen** (tab and title האזנה): four modes → content → player; stories open in
the reader already reading aloud; situations / sentences keep the existing player (transport, repeats,
continuous, shuffle, three listening modes, quick listen) and resume inside a topic; **situation videos in a row**
plays the manifest's videos in journey order, auto-advancing in one player, skipping a clip that fails.

**Unchanged.** Missions 01–30 content, dialogues, prior learning, coverage, interaction counts, checkpoints, FSRS,
video resolution, sentences, translations, audio engine, Missions 16–19 visuals; progress (`ready.bootcamp.v2.*`,
`ready.foundation.v2`, `ready.zerostart.v1`, listening bookmarks) — no store added, moved or reset. The Daily Goal
stays the one global floating timer; Home is laid out so it never covers a choice (checked at 360 / 390 / 430).
The `readiness` detail view is kept but no longer linked.

**Verification.** `app/uxSimplification.test.ts` (30 tests) + updated nav / copy / free-learning / companion /
review / listen / foundation-tiles / video / Daily Goal / Mission 18 tests; typecheck, lint, the full suite, build
and smoke green. Real Chrome (CDP, real taps): a 63-check click-through (routing, Back targets, player controls,
translation modes, story autoplay, video auto-advance + safe-skip, saved progress intact, no console errors) and
before/after screens at 360 / 390 / 430 × HE / EN + desktop: text in Home's first screen HE 283 / 422 / 440 →
208 characters and EN 386 / 460 / 533 → 243; Situation 1 from y≈595–628 (behind a first-visit pop-up) to y=229 at
every width; Listen's landing shows four modes and no player (it opened on the tabs, a 25-topic queue and the
player together).

## Responsive pass — phone, iPad, desktop — 2026-11-18

**Why.** Phones were approved; on iPads and desktops the same screens read as a phone column floating in a large,
empty canvas (Home used ~40% of a 768×1024 iPad and 42% of a 1280×800 laptop; 316px-wide Situations cards broke
titles mid-word; a square story cover was cropped into a 708×304 strip; the 9:16 video was 264×470 on a laptop).

**What.** Presentation only — `apps/web/src/app/responsive.css` (new, imported after `styles.css` in `main.tsx`;
every rule inside a `min-width ≥ 768px` query): 2×2 tiles on the launch pages (Home · Basic words · the Listening
hub) on a centred `--launch-max` stage; Situations and the listening lists two-up, three-up on wide desktops (cards
≥ 360px); Games & stories two-up / three-up with a centred last row; the library's review cards in one row; the
listening player in one column with its title; the story cover whole, beside its title; on landscape screens the
situation video beside its controls (374×664 at 1280×800); mission tile pairs ≤ 540px, grids ≤ 640px, pictures ≤
560px on desktops; sheets as centred dialogs (the Foundation's categories 4–5 across); desktop pages' first row
level with the rail's READY; hover shadows for pointers. One phone-visible fix in `styles.css`: `.reading-gear {
width: auto }` — the story player's ⚙ (also `.btn-secondary`, width 100%) pushed "✓ Quiz" off-screen at every width.

**Unchanged.** Content, copy, markup, routes, navigation, stores and progress; Daily Goal logic, storage and CSS;
Missions 01–30, dialogues, interaction counts, prior learning, checkpoints, the Mission 16–19 visual work (its
scoped CSS untouched); video sequencing; audio.

**Verification.** `app/responsive.test.ts` (18): the stylesheet cannot reach a phone, is loaded last, uses logical
properties only, generates no content and hides nothing, and the rendered screens still have the markup its
selectors rely on. Typecheck ✓, lint 0 errors (2 pre-existing warnings), 3,658 tests / 111 files ✓ (UI + nav 75,
listening 119, Daily Goal 46, Missions 16 / 17 / 18 / 19: 80 / 80 / 56 / 70, the mission suite 2,968), build ✓,
smoke ✓. Real Chrome (CDP, real taps): 23 screens × 360 / 390 / 430 / 768 / 820 / 1024 / 1280 / 1440 × HE / EN
(368 captures) — no horizontal overflow, nothing on the rail, the Daily Goal never on a CTA / transport / bar / rail
and nothing under it at the end of any scroll; an interaction check (24 at tablet / desktop sizes, 23 on phones:
Home tiles, the Foundation dialog's ✕ / scrim / Escape, the quiz button, the video run's prev / next / practice, the
rail) passes at 360, 390, 768, 1024, 1280 and 1440. Phones: 104 of 138 captures byte-identical to before; the
other 34 are the story player (the fix) and live content (video frames, shuffled answer tiles, a pulsing CTA, audio
icons) that differs just as much between two captures of the unchanged build — none unexplained.

## Mission 20 — Past & Recent Events — 2026-11-24

**What.** Mission 20 rebuilt as a short, practical, game-like conversation about yesterday — no tense lesson. Locked
dialogue (EN / ES / FR exact; the brief's Hebrew support). Four production tools (I went to ___ · I saw ___ · I ate ___ ·
What did you do yesterday?), "It was great" and "I stayed in ___" kept minimal, the friend's day as one comprehension
moment, the Yesterday Story (📍 / 👀 / 🍽️ / ⭐ ‖ 🛏️) filling only after each answer, three verified-prior transfers
(the beach · chicken · a hotel) and a final on another day (the centre · the museum · chicken · a hotel). 21
interactions (8 teaching · 3 transfer · 4 no help · 6 final). Removed from the old Mission 20: the six tool cards, the
listening drill, the six-round quick reply, the five-round swap with "It was bad.", the sentence builder, the review deck
and the canonical speed replay. "It was bad." archived; the recovery "repeat" branch dropped.

**Prior audit** (`learnedBefore(lang, 20)`): verified prior in EN / ES / FR — the old town, the market, great, good,
tired, the beach, the museum, a hotel, chicken, nothing (+ "Hi" / "Nice" / "Yes" / "Me?"); new and taught here —
yesterday, fish, Argentina, last month, hostel, all day, every past form.

**Verification.** `mission20.test.ts` (64) + narrowed "later missions unchanged" pins in Missions 06–19 / Everyday /
Mastery / City tests (Missions 21–30 re-pinned from untouched content); typecheck, lint (0 errors), 3,758 tests / 112
files, build, smoke, content validation and the parity gate green. Real Chrome click-through (CDP, real taps, every
answer, one deliberate miss): 18 runs — 360 / 390 / 430 × EN / ES / FR × HE / EN UI — 9 / 9 checks each (the whole
mission to the victory screen, the slow re-ask, the story only grows, no overflow, the Daily Goal never on a control,
no console errors). Video: no `{lang}_20.mp4` yet — the step is skipped. Artwork: pending (manifest).

**Patch — the ask-back, owned alone (2026-11-24).** The fourth tool was retrieved as the whole locked line ("It was
good. And you? What did you do yesterday?"). Teaching, no help and the final now ask for the standalone question —
EN "What did you do yesterday?" · ES "¿Qué hiciste ayer?" · FR "Tu as fait quoi hier ?" (the sentence itself, no
wrapping text); the conversation keeps the long line exactly. The friend still asks "Was it good?" — and since the
right answer no longer answers it, no wrong option there starts with "Yes" (I ate → I saw / I went). "It was good" and
"And you?" are held to the comprehension standard (`hear`) — understood, never asked for alone; prior learning handed
to Missions 21+ is identical (diffed). Still 21 interactions; Missions 01–19 / 21–30 pins unchanged; 69 Mission 20 tests.

**Also fixed (from 646a4c5, card visuals):** the three `.card-visual` rules sat after the Mission 18 scoped block and
broke its guard — moved above it (rendering unchanged); two UX tests now check the card artwork instead of the emoji it
replaced.

## Mission 21 — Future Travel & Plans — 2026-11-27

**What.** Mission 21 rebuilt as a short, practical conversation about the NEXT TRIP — no future-tense lesson. Locked
dialogue (EN / ES / FR exact; the brief's Hebrew support). Four production tools (I'm going to ___ · I'll be there for
___ · I want to ___ · Where are you going next? — asked back ALONE outside the conversation), ✈️ MY NEXT TRIP (the
learner's own plan, shown from the start, ticked ✓ as it is told), two "which part of your plan?" boards (📍 where next
· 🌅 tomorrow morning — not 🎯), the friend's plan (🏠 going home) as one comprehension moment, and a final on ANOTHER
TRIP (Argentina · a week · the museum · trying diving · the beach · the station). 20 interactions (10 teaching /
comprehension · 4 no help · 6 final). Removed from the old Mission 21: the five tool cards, the listening drill, the
six-round quick reply, the five-round swap ("three days", Vietnam / Thailand), the sentence builder, the review deck and
the canonical speed replay; the two alternative answers and five short friend lines archived; "Please speak slowly."
no longer bundled.

**Prior audit** (`learnedBefore(lang, 21)`): verified prior in EN / ES / FR — "I'm going to" (Missions 12–13), "I want
to" (Mission 16), "how long", "two weeks", "week" (Mission 06), "Anything else?" (Mission 03), "tomorrow morning" (Mission
12), "I'm going home" (Mission 13), plus "¡Buen viaje!" / "Bon voyage !" and "el tren" / "le train" (ES, FR). New and
taught here: Vietnam, Hanoi, Thailand, the airport, the motorbike, "I'll be there", "after that", "be careful", "we'll
miss you" (EN "miss" / FR "manquer" registered as two senses — Mission 05's "you can't miss it" is not prior). English
"train" is NOT a prior word ("The train's right here"), so the final's second activity is Mission 16's "try diving".

**Verification.** `mission21.test.ts` (71) + narrowed "later missions unchanged" pins (Missions 06–20, City, Mastery,
Everyday: Missions 22–30 re-pinned from untouched content); typecheck, lint (0 errors), 3,876 tests / 113 files, build,
smoke, content validation and the parity gate green. Real Chrome click-through (CDP, real taps, every answer, one
deliberate miss) on the deploy-identical build: 18 runs — 360 / 390 / 430 × EN / ES / FR × HE / EN UI — 12 / 12 checks
each (the whole mission to the victory screen, the slow re-ask, MY NEXT TRIP visible from the first card and ticks only
growing, the friend's plan never on screen early, the ask-back offered alone, ANOTHER TRIP shown, no overflow, the Daily
Goal never on a control, no console errors). Video: no `{lang}_21.mp4` yet — the step is skipped. Artwork: pending
(manifest). The practice-audit doc was regenerated — it also picks up the Mission 20 artwork commit's card icons.

## Mission 22 — Fixing Problems — 2026-11-27

**What.** Mission 22 rebuilt as ONE practical skill in two locked scenes: notice → explain → ask for a fix. Locked
dialogue (EN / ES / FR exact; the brief's Hebrew support; the "Later…" cue shown, never spoken). Four production tools
(This isn't what I ordered. · I think there's a mistake. · ___ isn't working. · Can you fix it?), "Can I change rooms?"
with one meaningful retrieval (fix ≠ alternative), the secondary lines as a card and the conversation, "No problem, thank
you." carried by the conversation (verified prior). 🧰 FIX IT: the learner's own problems shown from the start, each ⚠️ →
🗣️ → ✅, a solution on the board only once heard and understood ("what did they do?" right after each fix). One
not-working swap (the key) and a final of NEW PROBLEMS (fish though you ordered chicken · the key isn't working · Can you
fix it? · a new key for room 204 though yours is 305). 21 interactions (12 teaching / comprehension · 4 no help · 5
final); never two card screens in a row. Removed from the old Mission 22: the six tool cards, the listening drill, the
match game, the ten-round chains, the "There's a problem with ___" swap, the review deck and the canonical speed replay;
six short staff lines archived; "Can you help me?" and "Please speak slowly." no longer bundled.

**Prior audit** (`learnedBefore(lang, 22)`): verified prior in EN / ES / FR — the bill (Mission 14), room and key
(Missions 04, 08 — the hotel sense), "No problem" (Mission 04), "thank you", "How can I help you?" (Mission 08), "Good
night", chicken (Mission 14), fish (Mission 20), Wi-Fi (not used); EN "order" (the restaurant sense, Missions 14–15); ES
"enseguida" / FR "tout de suite". New and taught here: ordered, pasta, steak, mistake, twice, charged, refund, the air
conditioning, working, fix, noisy, quieter, change rooms, the right one, right away (EN), dessert, on the house, send
someone. Senses: ES "cuenta" registered (the bill ≠ "por cuenta de la casa"); EN "right" (one line holds two senses) and
"change" (a bare Mission 07 card) are guaranteed at chunk level; "working" was never met before.

**Verification.** `mission22.test.ts` (66) + narrowed "later missions unchanged" pins (Missions 06–21, City, Mastery,
Everyday: Missions 23–30 re-pinned from untouched content); typecheck, lint (0 errors), the full suite, build, smoke,
content validation and the parity gate green. Real Chrome click-through on the deploy-identical build: 18 runs — 360 /
390 / 430 × EN / ES / FR × HE / EN UI — every answer tapped, one deliberate miss, both conversations, the key swap, the
final and the result (no solution on screen before its line, FIX IT only accumulating, no overflow, no console errors).
Video: no `{lang}_22.mp4` yet — the step is skipped. Artwork: pending (manifest).

**Patch — Missions 21–22 (2026-11-28).** Mission 21's final now has all four tools: the "I want to try diving" round
is replaced by the ask-back, asked alone ("Where are you going next?" · "¿A dónde vas después?" · "Tu vas où après ?");
still 20 interactions. Mission 22 compressed from ~77 to 59 measured taps (16 interactions): four card screens instead of
nine (each followed by an action), four "what did they do?" taps (🍝 · 💰 · 👨‍🔧 · 🔑) instead of five, the restaurant
tools first chosen in the conversation (the hotel's AC and "Can you fix it?" keep their practice round), and only two
receipts (the board before the conversations, the result). The dessert, "Let me check the bill." and room 305 / the new
key are context only (never tested); "I was charged twice" and "Can I change rooms?" are practised in the conversations,
each against a real alternative. Four tools, No Help, the key transfer and the final are unchanged; both conversations
exact.

## Mission 23 — Opinions, Feelings & Reactions — 2026-11-28

**What.** Mission 23 rebuilt as A REAL SOCIAL DECISION: a friend suggests a tour; the learner gives an opinion,
disagrees, gives a reason, hesitates — and decides. Locked dialogue (EN / ES / FR exact — the canonical transcript is
byte-identical to the pre-pass one; the brief's Hebrew support). Five production tools, the arc OPINION → DISAGREE →
REASON → MAYBE → YES: I think it's too expensive. · I don't think so. · Because it's only one hour. · Maybe. I'm not
sure. (the reusable core; "— I'm tired" is its reason, said in the conversation only) · Okay, let's do it. Secondary
lines: "Yes, I like it." (verified prior — a confidence moment in the conversation, no card, no drill), "At six? That's
strange." (a card and the conversation). 🎟️ PICK A TOUR: two tours, every fact "?" until the friend says it (€50 → 1 hour
after the reason → 👎 · 👍 → 💰 free + 🕕 06:00 → 🤔 maybe → ⏱️ 2 hours → ✅). Two semantic taps only (what does your friend
think? · "free" here = no cost ≠ available). Final: ANOTHER PLAN — the museum (twenty minutes) and the beach near my
hotel, another arc (🤔 → 👎 → ✅), every detail verified prior; no canonical fact, not even as a wrong option.
17 interactions (7 teaching / comprehension · 5 no help · 5 final); 54 measured taps on a clean run; three card screens,
each followed by an action. Removed from the old Mission 23: the six tool cards, the listening drill, both ten-round
chats, the "I think it's ___" swap, the sentence builder, the review deck and the canonical speed replay; five short
friend lines archived (the friend's whole lines are the sentences).

**Prior audit (learnedBefore(lang, 23)).** EN: I think (Mission 22), too expensive, I like it (Mission 11), maybe, six,
morning, tired (Mission 13 "I'm just tired" — not Mission 20's "I was tired"), see you. ES: creo que (Mission 22), me
gusta, quizás, solo, a pie, seis, estoy cansado, nos vemos. FR: trop cher, peut-être, seulement, à pied, six, fatigué,
on y va (FR Mission 22 said "Je crois que…", so FR continuity lands on "Je ne crois pas"). "Yes, I like it.": a chunk in
EN / ES; in FR word by word with the like sense ("Ça vous plaît ici ?", Mission 11).

**Senses.** `WORD_SENSES` registers EN "free": available (Missions 12, 16, 18) ≠ no cost (this mission; Mission 24's
"It's free." now resolves to it too). `checkpointTransfer` compares words WITH their sense (`PriorLearning.lang`), so a
checkpoint line can no longer be satisfied by the other sense. "sure" / "sûr" (Sure! · Bien sûr) and "coming" (Coming
right up!) are guaranteed at chunk level; FR "plaît" has both senses genuinely taught before (please · like).

**Verification.** `mission23.test.ts` (73); full suite 115 files / 4034 tests; typecheck 0; lint 0 errors (2 old
warnings); content validation, parity, build, smoke pass. Missions 01–22 and 24–30 byte-identical (computed on the
pre-pass tree and on this one). Earlier tests' "later missions unchanged" pins now start at 24. Real click-through in
Chrome: EN / ES / FR × HE / EN interface × 360 / 390 / 430, each with one deliberate miss. Artwork pending (Astra pass,
`docs/MISSION23_ASSET_MANIFEST.md`); no Mission 23 video — the step is skipped.

## Mission 24 — CHECKPOINT: City & Conversation — 2026-11-29

**What.** Mission 24 rebuilt as an ADAPTIVE CITY CHECKPOINT — "can this learner handle a day in the city without
freezing?" — on a new pure engine (`cityCheckpoint.ts`, step kind `cityCheckpoint`): ⚡ CITY SCAN (six comprehension
checks of the other person's locked lines — ticket type, schedule, recommendation + free, what you ordered, yesterday,
how long — nothing taught first, no verdict; a miss sets `needsRepair[capability]`) → 🩹 QUICK FIX (only the misses: the
line with its meaning, then ONE fresh recognition check; zero misses → no screen at all) → 🗺️ CITY RUN (the four locked
scenes once — 🚉 → 🧭 → 🍝 → 💬, 16 learner turns; a first miss re-asks the SAME line slowly, a second shows one tiny cue,
the conversation then goes on) → 🔀 CITY MIX (six rounds, the same functions with new verified-prior details: the
airport, the free market, the chicken, the beach this morning, Argentina for one week, Hanoi tomorrow morning) → 🔧
FINAL FIX (only capabilities still unresolved — latest evidence a miss — one reminder + one fresh check each, at most
one per capability) → ✅ CITY READY (six capabilities, ✓ or "✓ Fixed during the run"; never a score, a percentage, XP,
a streak or a timer). Clean run: 28 interactions, 35 measured taps (no card, no reveal). The canonical transcript (who ·
text · Hebrew) is byte-identical to the pre-pass Mission 24 in EN / ES / FR; English keeps the repository's straight
apostrophe. Removed: the "should" context card, the legacy "You're going the wrong way." speed ambush, the recovery-tool
offers, the receipts and the closing proof card. The four scenes stay the mission's dialogues (transcript, Listen after
the pass); their wrong options live in the plan.

**Prior audit (learnedBefore(lang, 24)).** Every scan / fix / mix / repair line, every option and every changed detail is
retrievable in EN / ES / FR (`checkpointTransfer`, sense-aware); learner lines are taught lines (or taught chunks said in
a row), or one taught line with ONE changed detail (`DetailSwap`, each detail verified per language). Unusable details
found and avoided: ES "vaya", ES "perdón"; FR "l'hôtel"; Spain / France / Italy / Japan / Mexico; pizza / salad / soup.
"free" resolves to no-cost everywhere (the scan's trap is the available sense). Mission 24 teaches nothing:
`learnedBefore(lang, 25)` equals `learnedBefore(lang, 24)`.

**Reported, not hidden.** (1) "should" / "devriez" / "debería" is in the local's two locked lines; Missions 01–23 never
teach it, and Mission 24 no longer pretends to. (Superseded by the patch below: it is no longer in the scan.) (2) "Dessert is on the house!" stays context only (as in Mission 22). (3) Scene 4's "Maybe. I'm not sure — I'm
tired." → "Great! See you at six!" is kept as written.

**Re-scoped pins.** "Missions 24–30 unchanged" pins in mission16–23 tests now pin 25–30 (same value on the pre-pass
tree); Mission 23's "01–22 unchanged" pin re-pinned after the Mission 21 / 22 artwork commits (it already failed on HEAD);
`practiceCity.test.ts` hands Mission 24 to `mission24.test.ts`; Mission 15's and the vocabulary audit's "should card"
assertions now state the honest gap.

**Verification.** `mission24.test.ts` (70); full suite 116 files / 4087 tests; typecheck 0; lint 0 errors (2 old
warnings); content validation, parity, build, smoke pass. Missions 01–23 and 25–30 byte-identical (computed on the
pre-pass tree and on this one). Real click-through in Chrome (CDP, real taps): EN / ES / FR, a clean path and a weak path
(two scan misses → two quick fixes; a slow re-ask and a cue in the run; an unresolved ask-back and a mix miss → two final fixes), at 360 / 390 / 430.
No artwork generated (`docs/MISSION24_ASSET_MANIFEST.md`); no Mission 24 video.

### Mission 24 patch — no "should" cold test; one 💡 Recommendation chip (2026-11-29)

**Why.** The scan's recommendation check used the locked line "Really? Then you should try the old town. It's free."
Missions 01–23 never guarantee "should" / "debería" / "devriez", and a checkpoint must not cold-test new curriculum.

**Scan 3** is now "It's free." / "Es gratis." / "C’est gratuit." (HE "זה בחינם."), the locked line's own last sentence.
It tests FREE = NO COST (Mission 23's `free#no-cost`): 💰 "It costs nothing" ✓ · 🕒 "The person is available" (the other
sense) · 💶 "It costs a lot". Its quick fix repairs only that meaning: the card replays "It's free." with
"💰 It's free: it costs nothing — you don't pay.", then the market line as the fresh check (same options). Nothing in
the fix mentions "should" or recommending.

**Scene 2 chip.** The run's first recommendation line ("You should take the boat tour. It's fifty euros.") carries one
non-blocking chip on the local's bubble: "💡 Recommendation" / "💡 המלצה" (`SayTask.gloss`, rendered by `Speaker` as
`.city-gloss`). It names the function, never the word; no card, no Continue, no tap, not spoken. The old-town line has no
chip. The four scenes, the engine logic, City Mix, the six scan checks, 28 interactions and 35 clean-path taps are
unchanged. "should" stays comprehension-only context: `learnedBefore(lang, 25)` still equals `learnedBefore(lang, 24)`.

**Verification.** `mission24.test.ts` 86 (16 new, the brief's list as P1–P21); full suite 116 files / 4103 tests;
typecheck, lint (0 errors), build, smoke, content validation, parity pass. Real Chrome click-through (CDP): EN / ES / FR
clean (35 taps) and a path that picks the wrong FREE sense (37 taps; only the FREE fix; result "Fixed during the run").

## Mission 25 — Lost / Stolen / Police: one short survival story — 2026-11-29

**What.** Rebuilt as ONE story with a 📁 CASE FILE: 📱 PHONE GONE → 🔎 LOST OR STOLEN? → 👮 FIND POLICE → 📝 FILE THE
REPORT → 🎬 the two locked conversations (once each, supported) → ⚡ NO HELP (5) → 📁 ANOTHER CASE (5) → ✅ CASE STARTED.
Spec `core/lostStolen.ts`; journey `practiceLost.ts` (`m25Steps`); coverage `mission25Coverage.ts`; tests
`mission25.test.ts` (80); manifest `docs/MISSION25_ASSET_MANIFEST.md` (artwork pending — Astra pass).

**Tools (5, said whole, never explained).** I can't find my phone. · I think it was stolen. · Where is the police
station? · My phone was stolen. · I want to report it. "I think it was stolen." (what probably happened) and "My phone
was stolen." (the statement to the police) are two tools with two moments. The conversation wraps three of them
("No. …", "I don't know. …", "Yes, …"); outside it they are retrieved as their core.

**Prior audit (learnedBefore(lang, 25), EN / ES / FR).** Verified prior: Are you okay? · I don't know · I think · How
can I help you? · near · on the left · this morning · passport / my passport · I have · Thank you · okay. New
everywhere (taught on cards): phone, lose / lost-it, stolen, police, police station (Mission 05's "station" is the train
station — not assumed), happen, bus, report. "Good luck!" and "Okay. Let's start the report." are context only.
"Yes, I have my passport." is verified prior word by word in every language: a confidence moment in the conversation
(no card, no drill). EN "report" registered in WORD_SENSES: `report#tell-police` ("to report it", taught) ≠
`report#the-file` ("the report", context only).

**"should" / "debería" / "devriez".** Never taught, never tested, never prior: no card carries it; its destination is
taught on its own card ("go to the police"); the first time "You should go to the police." is heard it wears ONE
non-blocking chip — 💡 Recommendation / 💡 המלצה (`QuickReplyRound.note`, rendered as `.line-gloss`: never spoken, no
tap, not a button). It is the one unprepared word of the strict audit, on the chip line only;
`learnedBefore(lang, 26)` does not contain it.

**Comprehension.** Two semantic taps: "Did you lose it?" — 🔍 lost (it fell, you forgot it) ≠ 🏃 stolen (someone took
it); "Do you want to report it?" — 📝 an official report ≠ 🔍 look for the phone again.

**CASE FILE.** Seven rows, all "?" at the start, forward only: 📱 missing → ⚠️ maybe stolen → 👮 near · on the left
(after the passer-by says it) → ⚠️ stolen → 📍 on the bus / 🌅 this morning → 📝 report yes → 🪪 passport yes (after the
conversation) → ✅ CASE STARTED.

**Final — ANOTHER CASE.** Same phone, another place and time, other people's words, verified prior: "Is everything
okay?" (Mission 14) · "Did you lose your phone?" · "There's a police station near here." · "And where did it happen?" →
"At the beach yesterday." · "And do you want to report it?". No bus, morning or left anywhere in it.

**Kept on purpose.** "Where did it happen?" (natural speed) still offers "What does that mean?" — the officer repeats the
SAME line slowly. It is the only mission that uses this help tool, and the toolkit must recur in the Core dialogues
(core30.test.ts). **Archived.** "I lost my passport." and "I can't find my wallet." (retired.ts): "lost" and "wallet"
are guaranteed nowhere, and the story is one phone. **Removed.** The key-sentence / listening drills, the situation
match, the swap, the review deck and the recovery ambush.

**Budget.** 18 interactions (8 teaching · 5 No Help · 5 final); 58 taps by the model, 57 measured in Chrome (+1 hub
start). **Scope.** Missions 01–24 and 26–30 byte-identical (computed on the pre-pass tree and on this one); earlier
tests' "later missions unchanged" pins now start at 26; practiceMastery.test.ts hands Mission 25 to mission25.test.ts.

## Mission 26 — Pharmacy & Health: one short pharmacy visit — 2026-11-30

**What.** Rebuilt as ONE light visit with a 💊 PHARMACY CARD: 🤕 WHAT'S WRONG? → ⚠️ SAFETY CHECK → 💊 HOW DO I TAKE IT? →
👀 YOUR INSTRUCTIONS → 🤧 ONE MORE THING → the card, complete → the locked conversation (once, supported) → ⚡ NO HELP
(4) → 💊 ANOTHER PHARMACY (5) → ✅ PHARMACY READY. Now a multilingual spec like Mission 25: `core/pharmacy.ts` (replaces
the three hand-written `day25.ts` files and `practiceMastery.ts`); journey `practicePharmacy.ts` (`m26Steps`); coverage
`mission26Coverage.ts`; tests `mission26.test.ts` (75); manifest `docs/MISSION26_ASSET_MANIFEST.md` (artwork pending —
Astra pass).

**Canonical normalisation (the only one, approved).** The instruction refers to no object in any support version: EN
"Please follow the instructions." (was "…on the label"), FR "Suivez bien les instructions." (was "…de la notice"), ES
"Siga las instrucciones." (was "…del prospecto"), HE "תפעל לפי ההוראות." (was "…בעלון"). Every other line is unchanged.

**Production (4, said whole, never explained).** I have a headache. · I'm allergic to penicillin. · How often do I take
it? · Do you have something for a cold?

**Prior audit (learnedBefore(lang, 26), EN / ES / FR).** "I'm allergic to ___" is verified prior in every language
(Mission 15: "I'm allergic to nuts.") — not taught again: one card, the whole line, whose meaning names only what is new
("penicillin") and points back to the restaurant. Also verified prior: I have · allergies · anything · anything else ·
need · something · help · twice (Mission 22) · after · day (EN / ES; FR "jour" is new) · Thank you. New everywhere (on
cards): what's the matter / qué le pasa / qu'est-ce qui ne va pas, headache, penicillin, give / before, how often,
meals, cold. "Is there anything else you need?" is verified prior word by word in every language (no card).

**Senses (WORD_SENSES, minimal).** EN `take#general` (take your time · I'll take it · take the boat tour — what was
already counted as known) ≠ `take#medicine`; EN `cold#temperature` ≠ `cold#illness` (only the illness is taught; a
synthetic "It's cold today." never satisfies it); EN `matter#whats-wrong` (any other "matter" stays unresolved); FR
`prends#general` (je le prends = I'll buy it) ≠ `prends#medicine` (je le prends tous les combien) — one small optional
`unless` guard on a sense, because the first chunk sits inside the second; ES `pasa#no-problem` / `pasa#come-in` ≠
`pasa#whats-wrong` ("¿Qué le pasa?" is taught whole, never satisfied by "No pasa nada" or "¡Hola! Pasa."). ES "tomo" and
"resfriado", FR "rhume" are new forms.

**Comprehension, not production.** Two meaning taps: "…any allergies?" — ⚠️ is anything dangerous for you ≠ 🤕 what is
wrong; 👀 YOUR INSTRUCTIONS — "Twice a day, after meals." → `2× · 🍽️ → 💊` (wrong tiles change one thing: `1× · 🍽️ → 💊`,
`2× · 🕐` any time — app-language captions, no target word; "before", "once" and "three times" are never used). The dosage
is deterministic UI, never artwork, and never a production target.

**Context only (never on a card, never tested before the conversation, not prior after).** "Good to know. This may
help." (before the conversation the medicine is handed over as a SITUATION — no "may" lesson; after it, the line is No
Help's prompt), "Please follow the instructions.", "Here you go. Feel better soon!". "Thank you!" is verified prior,
said in the conversation only.

**PHARMACY CARD.** Five rows, all "?" at the start, forward only, drawn from plain serialisable state (`problem ·
allergy · frequency · mealTiming · additionalNeed`): 🤕 headache and ⚠️ penicillin after the learner says them; 💊 2× a
day and 🍽️ after meals after the pharmacist says it (the instruction tap); 🤧 something for a cold after the learner
asks → ✅ PHARMACY READY.

**No Help (exactly 4).** What's the matter? · …any allergies? · This may help. · Is there anything else you need? → the
four production lines. **Final — ANOTHER PHARMACY (5).** "Good morning! How can I help you?" · "Do you have any
allergies?" · "Here you go." · the instruction in another order and picture ("After meals, twice a day.") · "Anything
else?" — all verified prior or this mission's own words; no new symptom, medicine or frequency.

**Archived.** "I have a stomach ache.", "It hurts here.", "Take this twice a day.", "After meals.", "You should see a
doctor.", "Feel better soon!" (retired.ts — one visit, no symptom list, no "should", context only). **Removed.** The
key-sentence / listening drills, the two match boards, the review deck, the recovery ambush and the help tools in the
conversation (a miss is asked again slowly; the global toolkit still recurs: repeat 8 missions, slowly 11).

**Budget.** 15 interactions (6 teaching / comprehension · 4 No Help · 5 final); 46 taps by the model, 45 measured
in Chrome (+1 hub start). **Video.** Standard resolver (`{lang}_26.mp4`); the unrelated local `en_26.mp4` / `es_26.mp4` /
`fr_26.mp4` stay untracked and are excluded from the release build, so production has no Mission 26 video and the step
is skipped. **Scope.** Missions 01–25 and 27–30 byte-identical (computed on the pre-pass tree and on this one); earlier
tests' "later missions unchanged" pins now start at 27; practiceMastery.test.ts hands Mission 26 to mission26.test.ts.

## Mission 27 — Emergency: one short SOS call — 2026-11-30

**What.** Rebuilt as ONE short call with a 🚨 EMERGENCY CALL board: 🆘 ASK FOR HELP → 🙋 who are they asking about? →
🚑 GET AN AMBULANCE → 📍 GIVE YOUR LOCATION → ⏳ WHAT TO DO NOW → the board, complete → the locked call (once,
supported) → ⚡ NO HELP (4) → 🚨 ANOTHER EMERGENCY (5) → ✅ CALL COMPLETE. The spec keeps its file (`core/emergency.ts`,
now step-authored); journey `practiceEmergency.ts` (`m27Steps`); coverage `mission27Coverage.ts`; tests
`mission27.test.ts` (78); manifest `docs/MISSION27_ASSET_MANIFEST.md` (artwork pending — Astra pass). The canonical
dialogue was already exact in EN / ES / FR / HE — no normalisation.

**Production (4, said whole, never explained).** I need help. · No, but someone is hurt. (the reusable tool: "Someone
is hurt.") · Please call an ambulance. · I'm at the train station. **Secondary.** "Okay, I'll stay here." — not safe as
is (EN "stay" in this sense, ES "quedo", FR "je reste" are new), so ONE card on the instruction's screen and said once in
the call; never drilled, never in No Help.

**Prior audit (learnedBefore(lang, 27), EN / ES / FR).** Verified prior: need · help (Can you help me? · How can I help
you?) · someone · please · the police (Mission 25) · Where are you? (EN / ES as a chunk, FR word by word) · FR "la gare"
and "arrive". "I need help." — every word prior, the LINE never: one whole-line card. New (on cards): emergency
services / what's wrong, hurt / herido / blessé, ambulance, call / llame, EN "train", person / persona / personne, the
"do not leave" sense of stay. Final location: "the beach" is verified prior in all three languages; "the hotel" is not
(FR "l'hôtel" never taught with its article); "the airport" would also pass.

**Senses (WORD_SENSES, minimal — each form really used in two meanings).** EN `stay#visit` (Enjoy your stay!) ·
`stay#lodge` (Where did you stay?) ≠ `stay#remain` (stay there · stay with · I'll stay here); ES `quédese#keep` (Quédese
con el cambio) ≠ `quédese#stay`; FR `restez#how-long` (Vous restez combien de temps ?) ≠ `restez#remain`; FR
`reste#the-rest` (le reste) ≠ `reste#stay` (je reste); FR `appelez#name` (Comment vous appelez-vous ?) ≠
`appelez#summon` (Appelez une ambulance). No sense for "hurt" (no prior use, no ambiguity), EN "call" or "help" (one
meaning) — "Please call an ambulance." is taught as the whole chunk.

**Comprehension, not production.** Two meaning taps: "Are you hurt?" — 🙋 about YOU ≠ 👤 about someone else; ⏳ "Good.
Stay there, and stay with the person." — 📍 stay, with the person ≠ 🚶 leave ≠ 📞 hang up and call later (app-language
captions, no target word, no first aid). "Do you need an ambulance or the police?" — a real choice: "Call the police!" is
the wrong option ("the police" prior, "call" on the ambulance card).

**Context only (never on a card, never tested, not prior after).** "Okay, stay calm." · "An ambulance is on the way." ·
"Help is on the way. You're doing everything right." (two French lines become word-recombinable — "Une ambulance
arrive.", "D'accord, restez calme." — but never a learned chunk).

**EMERGENCY CALL.** Five rows, all "?" at the start, forward only, drawn from plain serialisable state (`need ·
injuredPerson · service · location · nextAction`): HELP, SOMEONE ELSE, AMBULANCE and TRAIN STATION after the learner says
them; STAY HERE after the dispatcher's instruction is understood → ✅ CALL COMPLETE.

**No Help (exactly 4).** What's wrong? · Are you hurt? · Do you need an ambulance or the police? · Where are you? → the
four production lines. **Final — ANOTHER EMERGENCY (5).** "Emergency services — how can I help you?" · "Okay. What's
wrong?" (→ the reusable "Someone is hurt.") · "Do you need the police or an ambulance?" (the other order) · "And where are
you?" (→ "I'm at the beach.") · the instruction in other words ("Please stay there with the person.") — all verified
prior or this mission's own words; no new emergency word.

**Wrong options.** Only lines taught on a card first, the other service, or a verified-prior line ("I'm here on
holiday." — Mission 06 — the one wrong answer before any other line is taught). "I need help." and "Someone is hurt."
are never wrong side by side, nor where either is natural ("what's wrong?", "how can I help you?").

**Archived.** "Please call a doctor.", "Where is the hospital?", "Stay calm, help is coming.", "An ambulance is on the
way.", "Stay there." (retired.ts — one call, no doctor or hospital; the fragments are context or the dispatcher's whole
line). **Removed.** The key sentences, the reply drill, the service-choice situations, the review deck, the full-call
speed chain and the "slowly" help tool (a miss is asked again slowly; "slowly" still recurs in 11 missions).

**Budget.** 15 interactions (6 teaching / comprehension · 4 No Help · 5 final); 47 taps by the model, 47
measured in Chrome (+1 hub start), 49 with one miss. **Video.** Standard resolver (`{lang}_27.mp4`): none
exists, so the step is skipped; the unrelated local `en_26.mp4` / `es_26.mp4` / `fr_26.mp4` stay untracked and excluded
from the release build. **Scope.** Missions 01–26 and 28–30 byte-identical (computed on the pre-pass tree and on this
one); earlier tests' "later missions unchanged" pins now start at 28; practiceMastery.test.ts hands Mission 27 to
mission27.test.ts.

## Mission 28 — No Subtitles: a performance, heard not read — 2026-12-01

**What.** Rebuilt as a PERFORMANCE mission, not a lesson: 🎧 one opening card ("Listen. Understand. Respond.") → 🚉
GET AROUND (4) → 🍽️ EAT OUT (4) → 🌇 TALK TO SOMEONE (4) → 🎧 QUICK MIX (4) → ✅ YOU UNDERSTOOD REAL CONVERSATIONS. Zero
new production, zero Prime cards, zero grammar / builder / deck, and no separate No Help — the conversations ARE the No
Help. One new step kind, `noSubtitles` (engine `noSubtitles.ts` — pure, plain-JSON state; screen `NoSubtitlesStep.tsx`;
content `core/noSubtitlesDay.ts`, moved out of `core/checkpoints.ts`); coverage `mission28Coverage.ts`; tests
`mission28.test.ts` (63); manifest `docs/MISSION28_ASSET_MANIFEST.md` (artwork pending — Astra pass).

**The mode (`subtitles: false`).** On the clean path the other person is a figure and a sound: the bubble is a replay
button with a waveform and no words — no transcript, no Hebrew, no English gloss, no companion paraphrase (the companion
says only "Listen and respond."), no accessible name that repeats the line. The line plays as its screen appears; the
three answers (target language) are already there; answering speaks the learner's line, which cancels the line playing.

**Recovery ladder (per line, derived from that line's misses — it cannot outlive it).** Replay: unlimited, same line,
no state. 1st miss: the same line again, slowly (🐢) — still no text. 2nd miss: a one-line rescue transcript of THAT line
(target language, no translation); the next line closes it, a scene change closes it, nothing turns subtitles on. From
the 3rd miss each wrong pick is taken off, so a line always ends.

**Strict prior audit (learnedBefore(lang, 28), EN / ES / FR).** Every learner answer is a sentence of Missions 01–27
(same id); "I'll have the pasta, please." is never taught as one line but is transfer — "I'll have" (Mission 14) + "the
pasta" (Mission 22). Every answer-driving line has a verified-prior core (Where to · Single or return · Cash or card ·
Platform two · a table for · Anything to drink · ready to order · Is everything okay · Beautiful view · your first time
here · the old town · try 'Mama Rosa'). The one new wrapper: "how many people" (EN many / people, ES cuántas / personas,
FR personnes) around the verified "a table for" — the answer never depends on it; it is not learned afterwards.
"Perfect, follow me. Here are your menus." and the closings are verified prior anyway.

**ONE canonical change (should / debería / devriez — never taught in any language).** "Welcome! You should try the old
town." / "¡Bienvenido! Debería visitar el casco antiguo." / "Bienvenue ! Vous devriez essayer la vieille ville." →
"Welcome! The old town is beautiful." / "¡Bienvenido! El casco antiguo es precioso." / "Bienvenue ! La vieille ville est
magnifique." (HE "ברוך הבא! העיר העתיקה יפהפייה.") — every word verified prior; it still leads to "Can you recommend a
place?" and to Mama Rosa, in the old town. Every other line is the brief's, exactly.

**Quick Mix (4, rewordings of verified words only).** 🚉 "That's ten euros. Card or cash?" → By card, please. · 🍽️ "And
to drink?" → A bottle of water, please. · 🌇 "Hi! First time here?" → Yes, it's my first time here. · 🍽️ "Is everything
okay with the pasta?" → Yes, that was delicious! The bill, please. No new food, drink, place or payment word.

**Wrong options.** Every line has three options with three different intents (`NsIntent`): exactly one does what was
asked; the other two are verified-prior lines from other moments ("Which platform?" after "Platform two" is the listening
check). Lines that would also fit are never offered as wrong ("The bill, please." / "That was delicious!" alone after "Is
everything okay?", "A bottle of water" after "ready to order?").

**Nothing becomes prior.** No teaching encounter, no coverage concept registered: what is learned after Mission 28 equals
what was learned before it (words and concepts, in every language). "Later…" is app-language copy on the "Is everything
okay?" turn — shown, never spoken.

**Budget.** 16 interactions (12 + 4); 21 clean taps (opening 1 · answers 16 · scene ends 3 · result 1; replay not
counted), measured in Chrome (+1 hub start); 24 on the miss path (3 deliberate misses). Progress 🚉 → 🍽️ → 🌇 → 🎧 → ✅,
never a number; the result names transport, restaurant and conversation understood — no score. **Video.** Standard
resolver (`{lang}_28.mp4`), offered only after the performance (never in the hub before the pass, never mid-mission):
none exists, so the step is skipped. The local `en_26.mp4` / `es_26.mp4` / `fr_26.mp4` stay untracked and out of the
release. **Engine.** The old dialogue `audioOnly` flag (and `NpcSpeech`) are gone — no other mission ever used them;
every other conversation renders exactly as before. **Scope.** Missions 01–27 and 29–30 byte-identical (computed on the
pre-pass tree and on this one); earlier tests' "later missions unchanged" pins now cover 29–30; practiceMastery.test.ts
hands Mission 28 to mission28.test.ts; core30's help-tool recurrence is 7 missions (Mission 28 recovers by its own ladder).

## Mission 29 — Dress Rehearsal: one continuous evening — 2026-12-01

**What.** Rebuilt as ONE continuous evening, not four lessons: 🌙 one opening card ("Handle the evening on your own.") →
🚕 RIDE (3) → 🍴 DINNER (4) → the meal (3) → 👛 PAY (3) → ✅ EVENING COMPLETE. Thirteen decisions; nothing taught before
the learner acts (no card, deck, grammar or builder), no separate No Help, no Quick Mix, no second final — the payment is
the final. One `rehearsal` step on the performance engine of Mission 28 (`noSubtitles.ts`) with `subtitles: true`: the
other person's line is WRITTEN in the language being learned and never translated before the answer (not audio-only —
Mission 29 is not Mission 28). Content `core/dressRehearsal.ts` (moved out of `core/checkpoints.ts`); coverage
`mission29Coverage.ts`; tests `mission29.test.ts` (65); manifest `docs/MISSION29_ASSET_MANIFEST.md` (Astra pass).

**Strict prior audit (learnedBefore(lang, 29), EN / ES / FR) — NO canonical change needed.** Every learner line is a
sentence of Missions 01–28 learned whole, or every part of it learned: "Stop here, please. Keep the change." (two chunks),
"I'll have the pasta, please." ("I'll have" + "the pasta"), "No problem, thank you." ("No problem" + "thank you").
**Keep the change** — a covered Mission 07 chunk in all three languages, used as is. **The receipt** — "Would you like
the receipt?" / "¿Quiere el recibo?" / "Vous voulez le ticket ?" is a covered Mission 03 chunk in all three (FR "ticket"
is taught as the receipt; a transport ticket is "billet"): kept, not taught. Every answer-driving line has a verified
core (Where to · First time · Is here okay · a table for · ready to order · Anything to drink · Anything else · one steak ·
What did you order · I'll bring the right one · Is everything okay · Cash or card · the receipt). New words appear only in
context the answer never depends on: "how many people" (all three), ES "ciudad" ("su primera vez" decides — the known
Spanish gap stays a wrapper, not taught), "patience / paciencia" (a moment's last line).

**The one surprise is never announced.** The progress strip is 🚕 → 🍴 → 🍽️ → 👛: the third stage is a neutral 🍽️ "Meal"
until the steak is served, then ⚠️ "Problem". No picture shows the dish; the opening card names no scene and no problem.
No fact comes before its moment — wrong options are lines the evening already used, or verified-prior lines carrying no
evening fact ("I'm from Israel.", "Yes, please.", "That was delicious!", "How much is it?") — never "A table for two"
in the taxi or "By card" before the bill. Lines that would also work are never offered as wrong ("I ordered the pasta."
when the steak arrives, "A bottle of water" after "Anything else?", "That's all, thanks." for the receipt); two options
where a third would be fake.

**Continuity and recovery.** Each moment ends on its own last line with one light Continue — no scene intro, no
explanation; "Later…" is shown on the payment's first turn, never spoken. A miss: the same line again, slowly; a second
miss: that one line's meaning (app language), closed by the next line; from the third, wrong picks are taken off. The
evening adds nothing to what Mission 30 may assume (words and concepts identical before and after). **Result.** ✅ EVENING
COMPLETE — the ride, dinner, a problem (sorted), payment ✓; no score.

**Budget.** 13 decisions; 19 clean taps (opening 1 · answers 13 · moment ends 4 · result 1), measured in Chrome (+1 hub
start). **Video.** Standard resolver (`{lang}_29.mp4`), offered only after the evening — never in the hub before the pass,
never mid-mission; none exists, so the step is skipped. The local `_26.mp4` files stay untracked and out of the release.
**Engine.** The performance engine gained an explicit written mode, optional mix, stage veils, and a fix: a plan with no
mix ends on its result. **Scope.** Missions 01–28 and 30 byte-identical (pre-pass tree and this one); earlier tests' "later
missions unchanged" pins now cover Mission 30; practiceMastery hands Mission 29 to mission29.test.ts; core30's help-tool
recurrence is 6 missions (Missions 28–29 recover by their own ladder).

## Mission 30 — A Complete Day Abroad Alone: the capstone — 2026-12-01

**What.** Rebuilt as THE CAPSTONE of the Core 30: one complete day, then ✅ YOU'RE READY. 🎖️ one opening card ("A whole
day, morning to night — on your own.") → 🌅 START THE DAY (2) → 🚕 GET AROUND (3) → 🍽️ EAT & FIX IT (5) → 🌆 A REAL
CONVERSATION (7) → 🌙 END THE DAY (2) → ✅ YOU'RE READY. Nineteen decisions (ceiling 20); nothing taught (no Prime card,
deck, grammar, builder), no No Help, no Quick Mix, no extra final — the day is the course's final test. One `rehearsal`
step on the performance engine (the Mission 29 presentation, `subtitles: true`: the line is written in the language being
learned, never translated before the answer). Content `core/completeDay.ts` (moved out of `core/checkpoints.ts`);
coverage `mission30Coverage.ts`; tests `mission30.test.ts` (72, numbered 1–90); manifest `docs/MISSION30_ASSET_MANIFEST.md`.

**Strict prior audit (learnedBefore(lang, 30), EN / ES / FR) — NO canonical change.** The day's transcript is identical to
the pre-pass one in all three languages and the Hebrew support (the four-language dialogue document regenerated
byte-identical). Every word of every line — "traffic / tráfico / circulation" included — was met with its meaning before.
Every learner line is a sentence of Missions 01–29 learned whole or every part learned: the order is Mission 14's own
"I'll have the chicken, without onions, please." (now under its own id, `phrase.rest.chicken-no-onions`, same wording);
"Stop here, please. Keep the change." (two chunks); "The chicken. No onions, please." (EN: Mission 03's "Milk, no sugar."
pattern + Mission 14's "onions"; ES / FR "Sin cebolla / Sans oignons" learned whole); "Yes, thank you." ("Yes" + "thank
you"). **Duration:** "I'll be there for two weeks." / "Voy a estar allí dos semanas." / "Je vais rester deux semaines." is
EXACTLY Mission 21's line (same id, same wording) — no newer ES / FR form. **Onions:** "chicken", "without onions" and ES /
FR "no onions" are taught chunks; "with onions" is transfer (every word learned); nothing about onions is taught here.
Every answer-driving line has a verified core (your key · anything · where to · how long · is here okay · a reservation ·
ready to order · with onions · what did you order · everything okay · I'm from here, and you · what did you do today · did
you like it · where next · how long there · too far · that's true · room & breakfast at seven · your day).

**Decision compression.** "Okay, thank you.", "No problem, thank you." and "Thank you. Good night!" stay in the story but
are NOT decisions: each plays by itself after the other person's line (engine beats `aside` → `ack`, no option, no button,
no tap) and creates no prior. "There's a lot of traffic right now" is context only (the line before an acknowledgement).

**The one problem is never announced.** The timeline is 🌅 → 🚕 → 🍽️ → 🌆 → 🌙 and nothing else (no ✅ stage, no number,
no percentage; the meal stays a neutral 🍽️ before and after the dish — never ⚠️). No fact before its moment (map, fare,
traffic, chicken, onions, old town, Vietnam, two weeks, breakfast at seven, bill) — checked on every screen of the clean
and miss paths. Wrong options are lines the day already used, or verified-prior lines with no fact of the day; never a line
that would also work. Changed from the old Mission 30 (presentation, not dialogue): "I don't like it." (Mission 23 keeps it
untaught) → "Yes, it was great!"; "It's my first time here." (would fit "And you?") → "To this address, please.";
"I'm going to Vietnam." at "What did you do today?" (leaked Vietnam) → "Tomorrow morning I'm going to the airport."
(keeps the past/future contrast); "Is breakfast included?" (a traveller could ask it) → "For two weeks."; "Of course!"
(could answer "That's true") → "I went to the old town."; "A bottle of water" (fits "Is everything okay?") → re-ordering
lines; "To this address" at "Is here okay?" (could mean "no, to the address") → "For two weeks."; "The bill, please." at
the restaurant door (the bill is still to come) → "Yes, I have my key."; "That was delicious!" before ordering → "No — a
table for two, please."; "I ordered the pasta." (the same intent, Mission 29's fact) → "This isn't what I ordered.". Two
options on 18 decisions, three on one.

**Continuity and recovery.** One light Continue at each moment's end — no scene intro, no explanation; "Later…" is shown
before "Is everything okay?", never spoken. A miss: the same line again, slowly; a second: that one line's meaning (app
language), closed by the next line; from the third, wrong picks are taken off. The old three "ask for it slowly" decisions
are gone as decisions — the engine's slow repeat covers every line. Nothing here becomes prior (words and concepts after
Mission 30 = before it).

**The finale.** The day hands off (`plan.handoff`) straight into the mission's summary step, which is the capstone screen
`FinaleView` instead of the victory screen: ✅ YOU'RE READY · "You handled a complete day abroad on your own." · 🌅 Started
the day · 🚕 Got around · 🍽️ Ordered and fixed a problem · 🌆 Had a real conversation · 🌙 Finished the day · "30 missions
complete." — honest: shown only when the whole journey is complete (missions are never locked), else "N of 30 missions
complete.". No score, XP, streak, percentage, level, timer or fluency claim. Actions: Back to READY (Home) · Replay the
day. A tiny beat (a short staggered fade-in, reduced-motion aware), then ONE existing confetti burst + chime — only on the
FIRST completion; a replay ends on the same screen, calmly. **Completion** uses the existing progress model
(`completedDays` → `travelReadiness.allDone`): no flag of its own; survives a reload; a replay keeps it exactly once.

**Budget.** 19 decisions; 25 clean taps (opening 1 · answers 19 · moment ends 5), measured in headless Chrome on the
release bundle at 360 / 390 / 430 in EN / ES / FR (+1 hub start; 29 on the miss paths). **Layout fixes found by the
click-through.** The timeline gets five equal columns when the day is the whole timeline (`data-finish="handoff"`; the
grid had four + an auto ✅ column, which clipped 🌙 at 390). Shared performance view: a short written line no longer
breaks word by word ("See you tomorrow!", "À demain !" — the bubble's 82% cap referred to a parent sized by the bubble
itself; the column is capped instead) — Mission 29's short closings benefit too; no content changed. **Companion.** The
app's existing companion evolution overlay can follow a learner's FIRST-ever completion (fresh progress → a growth
threshold crossed): seen when Mission 30 is the first mission ever finished. After Missions 01–29 the capstone (+20 → 340
points) crosses no threshold, so no second celebration appears over the finale (checked in the browser).
**Video.** Standard resolver (`{lang}_30.mp4`), after the day, never before the pass; none exists, so the step is skipped.
The local `_26.mp4` files stay untracked and out of the release. **Engine.** Non-decision `aside` / `ack` beats and a
`handoff` plan option (no result screen, no ✅ stage); the summary step accepts a `finale`. **Scope.** Missions 01–29
byte-identical (pre-pass tree and this one); the earlier tests' Mission 30 pins are re-pinned after this pass;
practiceMastery hands Mission 30 to mission30.test.ts (its capability matrix now counts 19 decisions); core30's help-tool
recurrence is 5 missions (Missions 28–30 recover by their own ladder); the plan card no longer says "a meal that goes
wrong" or "a moment I did not catch".
