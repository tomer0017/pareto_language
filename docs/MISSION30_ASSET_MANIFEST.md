# Mission 30 — A Complete Day Abroad Alone: asset manifest

READY visual pass: **zero new images**, four existing assets across five moments. ONE day, not five unrelated asset packs. Visuals provide LOCATION and ATMOSPHERE, never ANSWER DATA.

| Slot | Asset | Context / leak review |
| --- | --- | --- |
| `hotel-day` | `images/mission08/how-can-help.jpg` | Same neutral reception at morning and night; no key, map, breakfast, clock or room-status signal. Existing timeline supplies time of day. |
| `taxi-day` | `images/mission29/taxi-evening.jpg` | Reused rear-seat ride; warm interior and blurred exterior are acceptable as context at thumbnail size. No exact hour asserted by art; timeline carries daytime sequence. No address, fare, meter or explicit traffic jam. |
| `restaurant-day` | `images/mission15/waiter.jpg` | Same normal restaurant art throughout, including onion problem; no chicken, onions, steak, pasta, water, bill or payment. |
| `city-afternoon` | `images/mission20/chat.jpg` | Neutral travel conversation; no flag, named old town, Vietnam, duration or stated opinion. |
| `day-timeline` | existing deterministic UI | 🌅 → 🚕 → 🍽️ → 🌆 → 🌙 unchanged; no extra scene cards. |
| `ready-finale` | existing deterministic UI | YOU'RE READY, five recap moments, completion tally, buttons and existing first-completion confetti unchanged. No success illustration. |

## Reuse and continuity

Inspected Mission 08 hotel, Mission 07 placeholders / Mission 29 taxi, Mission 14 / M15 restaurant and M22 wrong-meal, and Mission 20 / 21 / 23 social assets. M22 wrong-meal visibly shows steak and is excluded: M30 is chicken with onions. Dialogue/UI alone carries WITH ONIONS versus NO ONIONS, at the existing reveal point. The restaurant image never changes to a wrong dish.

Same hotel at both ends closes the day. Shared teal-shirt traveller, warm restaurant and familiar social art maintain continuity. No new nighttime duplicate, recoloring or atmospheric overlay is needed; deterministic timeline marks the passage of time. All languages share identical mappings.

Scene pictures are capped at 160 × 90 px with contain-fit, scoped to `complete-day`. No cropped content or overlays. No dialogue, 19 decisions, answers, recovery, prior logic, finale logic, completion state or mission flow changed.

## Verification

Focused M30 asset, EN/ES/FR parity, 19-decision, reveal-order, onion, timeline, finale and persisted-completion checks pass. The completion tests must run as a group because the replay test uses the previous test’s saved completion. Typecheck, build and focused ESLint pass. Normalized content comparison confirms the only production content change is scene-image mapping; engine, finale and completion code are untouched.

Native Chrome local production-component preview checked all five scenes plus the existing finale at 360 / 390 / 430: images fully visible, no horizontal overflow, readable timeline, unobscured choices. Finale shows five recap items, completion tally and both action buttons without clipping. Full manual QA remains with the user.

## Release

production verification blocked by existing Pages 404

No hosting/repository settings changed and no deployment attempted. `en_26.mp4`, `es_26.mp4`, `fr_26.mp4` remain untracked and untouched, excluded from build, commit and deployment.
