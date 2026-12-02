# Mission 25 — Lost / Stolen / Police: asset manifest

READY visual pass: **one new image**, two existing assets reused. No dialogue, answers, interactions, CASE FILE, No Help, Final or prior-learning changes.

| Slot / prop | Asset | Meaning and reveal boundary |
| --- | --- | --- |
| `phone-missing` | `images/mission25/phone-missing.jpg` | Traveller checking empty pocket and bag; no phone, thief, police, transport, passport or report. Missing does not imply stolen. |
| `lost-or-stolen` | 🔎 deterministic UI | Existing distinction remains; no artwork biases the answer. |
| `police-station` | `images/mission22/hotel-problem.jpg` | Reused calm help-desk context, only in FIND POLICE cards where police is introduced by text. No direction or location clue. |
| `police-desk` | `images/mission22/hotel-problem.jpg` | Same help-desk meaning, same image; police identity stays in existing text/UI. No paperwork or passport. |
| `bus-morning` | `images/mission19/onboard.jpg` | Existing public-transport interior, only on the “On the bus this morning” card. Originally train art; used as general onboard context, not a literal bus depiction. Exact vehicle and time remain text/UI. No clock, sunrise, route or destination. |
| `report` | 📝 deterministic UI | No new paperwork illustration. |
| `case-file` | 📁 deterministic UI | Board and CASE STARTED remain unchanged; no success art. |

All paths are shared by EN/ES/FR. No language-specific art, copied assets or restyling. M20 chat and M24's reused restaurant/station scenes add no useful clarity to this incident. No separate passport artwork.

## New image

Saved: `apps/web/public/images/mission25/phone-missing.jpg`, 384 × 256 JPEG. Generated using the built-in image_gen tool, then reduced for the existing card display. Full landscape retained with the existing contain treatment.

Final prompt: Use case: illustration-story. Create one landscape 3:2 premium modern friendly travel illustration for READY language learning, matching polished realistic painted travel scenes. One young adult male traveler, olive skin, dark wavy hair, light stubble, teal overshirt over cream shirt, tan backpack. On a quiet neutral city sidewalk, he looks down with mild puzzled concern while checking an empty trouser pocket and his open bag for a missing phone. Clear natural hands, simple uncluttered scene, central mobile-safe composition readable at thumbnail size. Communicate only 'I cannot find my phone', not certain theft. No phone visible. No other people, thief, theft, police, uniforms, bus, transport, passport, documents, reports, signage, letters, digits, text, logos, arrows, clock, sunrise or dramatic crime. Soft neutral daylight without an identifiable time of day. Calm practical mood, sophisticated proportions, not cartoonish or stock-looking. One scene, no collage.

## Verification

Asset paths, EN/ES/FR parity, existing reveal-order/CASE FILE checks and interaction budget are checked by focused M25 tests. Only slot image properties and their documentation/tests changed. No renderer, board, content or logic changes.

Eight focused tests pass, along with typecheck, production build and focused lint. Native Chrome local preview at 360 / 390 / 430 checked all three card groups: images remain uncropped, no horizontal overflow, CASE FILE remains readable, and controls are unobscured. Long card groups retain existing vertical scrolling. Full manual QA remains with the user.

Production: production verification blocked by existing Pages 404

No repository settings changed. Mission 26 videos are untouched and excluded from build/commit/deployment.
