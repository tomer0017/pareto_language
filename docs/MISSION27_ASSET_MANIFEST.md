# Mission 27 — Emergency: asset manifest

READY visual pass: **one new image**, one exact existing M19 asset reused. Existing M06 phone art was inspected but shows an airport; it would add an unsupported location. No extra injury, service, instruction or outcome art.

| Slot / prop | Asset | Meaning / reveal boundary |
| --- | --- | --- |
| `emergency-call` | `images/mission27/emergency-call.jpg` | Calm focused caller with visible phone and neutral backdrop. Used by dispatcher questions and asking for help; no person hurt, chosen service, location, instruction or outcome shown. |
| `someone-hurt` | 🤕 existing UI | Semantic distinction remains deterministic; no injury scene. |
| `ambulance` | 🚑 existing UI | Service choices remain language-led, no arrival artwork. |
| `train-station` | `images/mission19/platform.jpg` | Exact M19 reuse only on “I'm at the train station” card, where location is introduced. No station scene on earlier cards or in Final's different location. |
| `stay-with-person` | 🧍 existing UI | Instruction remains text/audio/UI; no demonstration scene. |
| `emergency-card` | 📋 existing UI | Progressive EMERGENCY CALL board and CALL COMPLETE unchanged. |

## Information gap

No first aid, treatment, blood, wound, visible serious injury, emergency number, text, logo or service vehicle in the new image. Calm serious expression and neutral background communicate calling only. The station photo gives location context, not an outcome. No image-based answer choices were added.

EN/ES/FR share the same mapping. No dialogue, wording, answers, interactions, emergency-call logic, No Help, Final, prior-learning or pedagogy changes. Existing semantic icons are retained wherever facts or instructions matter.

## New image

Saved: `apps/web/public/images/mission27/emergency-call.jpg`, 384 × 256 JPEG. Built-in image_gen generation, reduced for existing contain-fit cards. No copies or restyling of reused station art.

## Generation prompt

Final generation prompt: Use case: illustration-story. One landscape 3:2 premium READY travel-language illustration: an adult traveler with olive skin, dark wavy hair, light stubble, teal overshirt over cream shirt and tan backpack holding a clearly visible plain smartphone to his ear, calmly making an urgent call. Serious focused attentive expression, composed posture, not smiling and not panicked. Neutral softly blurred urban wall and greenery behind him, no identifiable location. Waist-up centered mobile-safe framing with the entire phone and hands visible. Clean modern realistic painted illustration, friendly natural proportions, soft neutral daylight, restrained everyday colors. Only meaning: a traveler calling for help. No other people, injured person, wound, blood, bandage, treatment, distress, visible serious injury, ambulance, police, emergency vehicles, siren, station, railway, airport, beach, clock, map, outcome or instructional gesture. No text, numbers, readable screen, logo or badge. No cinematic drama, hospital or medical imagery. One simple scene.

## Verification

Six focused M27 tests pass: assets, language parity, reveal boundaries, board state/progression and interaction budget. Typecheck, build and focused lint pass. Normalized source comparison confirms only visual mappings/comments changed.

Native Chrome local production-component preview: opening call cards and unknown board fields visually checked at 360 / 390 / 430; no image crop, horizontal overflow or artwork overlap. Long cards retain existing vertical scrolling. Station/choice screenshots could not be completed because native capture returned a solid turquoise frame, including after reload. Full mobile verification is therefore partial; manual QA remains with the user.

## Release

production verification blocked by existing Pages 404

No deployment or repository-settings changes. `en_26.mp4`, `es_26.mp4`, `fr_26.mp4` remain untouched, untracked and excluded from build, commit and deployment.
