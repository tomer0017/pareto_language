# Mission 29 — Dress Rehearsal: Full Evening: asset manifest

READY visual pass: one new neutral taxi image; two existing restaurant images reused. M07 was inspected: its manifest and slots still have emoji placeholders and no taxi assets exist. Visuals provide CONTEXT, never ANSWER DATA.

| Slot | Asset | Use and disclosure |
| --- | --- | --- |
| `taxi-evening` | `images/mission29/taxi-evening.jpg` | Ride context only; no destination, address, landmark, meter, payment or change. |
| `restaurant-evening` | `images/mission15/waiter.jpg` | Same warm restaurant scene for Dinner and Pay. One diner, closed menu, no food, drink, bill, money, terminal or receipt. No table-for-two cue. |
| `wrong-meal` | `images/mission22/wrong-meal.jpg` | Only the meal scene, starting with the NPC's served-steak line; never during Ride, Dinner or its closing. Same warm restaurant palette and teal-shirt traveller; no replacement dish or payment clue. |
| `evening-progress` | existing deterministic UI | Neutral Meal until the existing steak reveal; Problem only then. No new transitions or taps. |

The latest visual brief supersedes the old manifest's prohibition on drawing the wrong dish at all: it now appears only with the existing served-steak reveal. Scene transitions and progress timing remain entirely engine-controlled and unchanged. Pay returns to the same neutral restaurant context used for Dinner.

Shared EN/ES/FR mapping. Images are 160 × 90 contain-fit, scoped to `full-evening`, with no cropping or overlays. No dialogue, answer, 13-decision budget, engine, recovery, prior-learning, mission flow or finale changes. The renderer only gains a plan ID attribute for scoped styling.

## New asset

`apps/web/public/images/mission29/taxi-evening.jpg`: 384 × 256 JPEG, built-in image_gen generation reduced for existing scene presentation. No duplicated M29 restaurant assets.

## Generation prompt

Final generation prompt: Use case: illustration-story. One landscape 3:2 premium modern READY travel illustration, neutral taxi ride context in early evening. Young adult olive-skinned male traveler, dark wavy hair, light stubble, teal overshirt over cream shirt and tan backpack beside him, seated calmly in rear seat of a clean taxi. A driver seen only from behind in the foreground, anonymous softly blurred city lights through windows. Natural friendly polished realistic painted style consistent with READY restaurant travel artwork, warm understated lighting, no cinematic drama. One clear meaning: taxi ride. No identifiable destination or landmark, address, map, screen, taxi meter, money, change, payment card, receipt, luggage handover, pointing or arrival gesture. No readable text, digits, signs, logos or brands. Centered mobile-safe composition, entire traveler head and shoulders visible, simple scene, not childish, not stock-looking.

## Verification

Nine focused M29 checks pass, including asset paths, EN/ES/FR parity, 13 decisions, wrong-meal reveal, information gap, immediate choices and recovery. Typecheck, build and focused ESLint pass. Normalized source comparison confirms content and flow unchanged; the shared renderer only adds a styling attribute.

Native Chrome local production-component preview checked Ride, Dinner, Meal and Pay at 360 / 390 / 430: no crop or horizontal overflow, readable progress, unobscured choices, consistent warm restaurant context. Meal artwork switches with the existing served-steak line; Pay returns to neutral restaurant art. Full manual QA remains with the user.

## Release

production verification blocked by existing Pages 404

No deployment or repository settings changed. `en_26.mp4`, `es_26.mp4`, `fr_26.mp4` stay untracked, untouched and excluded from build, commit and deployment.
