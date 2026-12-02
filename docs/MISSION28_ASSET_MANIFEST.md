# Mission 28 — No Subtitles: asset manifest

READY visual pass: **zero new images**, three exact existing assets reused. Art supplies CONTEXT, never ANSWER DATA.

| Slot | Existing asset | Context / leak review |
| --- | --- | --- |
| `station` | `images/mission19/platform.jpg` | Station environment without ticket, payment, price, platform number, museum, stop count or signs. |
| `restaurant` | `images/mission15/waiter.jpg` | Same restaurant world as M14, but a single diner and waiter rather than the two guests in M14/M22. No table-for-two cue, water, food or bill; menu is closed and pad unreadable. |
| `viewpoint` | `images/mission20/chat.jpg` | Casual travel conversation with neutral coastal background; no named landmark, old-town scene, recommendation name, first-visit signal or answer intent. Reused social context, not a literal viewpoint illustration. |
| `no-subtitles-progress` | 🎧 existing deterministic UI | Quick Mix remains image-free; progress and result unchanged. |

## Presentation and information gap

One stable image per scene across all its turns and closing, shared by EN/ES/FR. No text overlays, labels, answer pictograms or location-specific clues added. All three source images were visually inspected. M14/M22 restaurant art with two guests or water was rejected; M19 desk includes ticket/payment context, so the platform environment is safer. M21 destination/home artwork and M11 old-town viewpoint were rejected as overly specific.

M28 images are capped at 160 × 90 px, contain-fit, scoped only to the no-subtitles engine. Waveform, replay and answer controls remain dominant. Other missions retain existing sizing.

Clean path remains audio-first with immediate choices and no NPC transcript, translation or gloss. Replay, slow repeat, second-miss transcript, wrong-option removal, Quick Mix, interaction count and prior-learning are unchanged. No scene artwork varies with a correct answer or miss.

## Verification

Focused M28 asset/parity, clean-path subtitle, replay, rescue, interaction-budget and Quick Mix checks pass. Typecheck, build and focused ESLint pass. Source comparison after removing only the added image map proves frozen content and Quick Mix unchanged; shared engine and renderer are untouched.

Native Chrome local production-component preview checked all three scenes at 360 / 390 / 430 px: full images visible, no horizontal overflow, waveform/replay and choices unobscured, no NPC transcript on the clean path. This is a quick visual check, not full manual mission QA.

## Release

production verification blocked by existing Pages 404

No deployment or repository-settings changes. `en_26.mp4`, `es_26.mp4`, `fr_26.mp4` stay untouched, untracked and excluded from build, commit and deployment.
