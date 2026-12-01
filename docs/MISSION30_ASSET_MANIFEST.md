# Mission 30 — A Complete Day Abroad Alone: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** No artwork was generated in this pass (Claude pass: deterministic UI and
emoji only). Every picture slot below renders a semantic emoji placeholder today (`core/completeDay.ts` —
`SCENES[].art`). When artwork lands, set the slot's `image` (a public path) and the scene switches to it in every
language.

**Visuals provide LOCATION and ATMOSPHERE, never ANSWER DATA.** The day's facts are in the dialogue. A picture may say
WHERE the learner is and WHEN in the day it is; it may never show what is about to be said or what is about to go
wrong.

**One day, not five asset packs.** Mission 30 should feel like a journey through ONE day: the same traveller, the same
city, the light moving from morning to night — not five unrelated scenes. Reuse aggressively: the capstone needs almost
no new art.

## Reuse first

| Moment | Reuse candidate | Notes |
| --- | --- | --- |
| 🌅 hotel, morning | Mission 08 (hotel check-in) | the same lobby, morning light |
| 🚕 taxi, day | Mission 07 (taxi) / Mission 29 `taxi-evening` | the same back seat, daylight |
| 🍽️ restaurant, day | Mission 14 (restaurant) / Mission 29 `restaurant-evening` | the same room, daylight — the dish is never drawn |
| 🌆 conversation, late afternoon | Mission 20 / 21 / 23 (past, future, opinions) | two travellers talking somewhere in the city |
| 🌙 hotel, night | Mission 08 (hotel check-in) | the morning lobby again, at night: the day comes full circle |

## Rules for the artwork

- **No answer data before it is said** — nothing readable, and nothing that shows:
  - 🌅 hotel — no map on the desk (the learner asks for one), no breakfast time, no clock reading seven;
  - 🚕 taxi — no meter or fare (fifteen euros is said, not shown), no traffic jam (the traffic is said, not shown), no
    address, no landmark;
  - 🍽️ restaurant — no dish (no chicken), **no onions**, no plate at all, no bill, no card, no cash;
  - 🌆 conversation — no flag, no Vietnam, no map, no old town, no calendar or "two weeks";
  - 🌙 hotel — no breakfast sign, no clock, no "7".
- **The one problem is never drawn.** No picture shows a wrong dish, onions, a frown, a warning sign or a waiter
  apologising — the onions exist only in the line "Here's your chicken — with onions!".
- **No text in the image**, in any language — the same picture for English, French and Spanish.
- The speaker's figure stays the existing cast glyph (`npcFor`): 🧑‍💼 the receptionist, 🧑‍✈️ the driver, 🧑‍🍳 the waiter,
  🧑 the other traveller.
- The timeline (🌅 → 🚕 → 🍽️ → 🌆 → 🌙 — no ⚠️, no numbers), the written line, the replay button, the options, the
  one-line rescue and ✅ YOU'RE READY are deterministic UI — never artwork.

## Slots (scene pictures)

Four slots for five moments — the morning and the night share the hotel (seen twice, the light changed).

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `hotel-day` | 🏨 | 🌅 START THE DAY and 🌙 END THE DAY (with a morning and a night light, or one neutral lobby) | the hotel reception — an empty desk, no map, no clock, no sign |
| `taxi-day` | 🚕 | 🚕 GET AROUND — all three turns, the fare and the goodbye | the back seat of a taxi in daylight — no meter, no traffic jam, no address |
| `restaurant-day` | 🍴 | 🍽️ EAT & FIX IT — every turn, "Later…" included | a restaurant in daylight, an empty set table — no food, no drink, no bill |
| `city-afternoon` | 🌆 | 🌆 A REAL CONVERSATION — all seven turns | two travellers on a bench or a café terrace, late light — no flag, no map, no landmark of the old town |

## Props

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `day-timeline` | 🌅 🚕 🍽️ 🌆 🌙 | the timeline — deterministic UI: the meal stays a neutral 🍽️ before and after the dish (never ⚠️); completed moments get ✓; no numbers, no percentage |
| `ready-finale` | ✅ | ✅ YOU'RE READY — deterministic UI (headline, one line, the five moments, "30 missions complete.") with one existing confetti burst, the first time only; no badge, trophy or certificate art |

## Video

The standard resolver plays `videos/{lang}/{lang}_30.mp4` when the file is in the released build; none exists, so the
video step (after the day, never before it) is safely skipped and the day ends straight into ✅ YOU'RE READY. The video
is never offered before the mission is passed, nor mid-mission: it would show the onions. The files named `en_26.mp4`,
`es_26.mp4` and `fr_26.mp4` in the local working tree belong to Mission 26, are untracked, and stay excluded from the
release until explicitly approved. No video was created in this pass.
