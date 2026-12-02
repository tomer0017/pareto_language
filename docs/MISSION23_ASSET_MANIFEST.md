# Mission 23 — Opinions, Feelings & Reactions: asset manifest

**Status: READY.** One new image; two existing assets reused for the other three slots.

| Slot | Asset | Meaning / source |
|---|---|---|
| `boat-tour` | `images/mission23/boat-tour.jpg` | Small sightseeing boat at a city pier; new. No price, duration, clock or opinion. |
| `walking-tour` | `images/mission21/hanoi.jpg` | Traveler exploring an old city on foot; reused unchanged. No free status, time, duration or decision. |
| `friend-discussion` | `images/mission20/chat.jpg` | Two travelers having a neutral conversation; reused unchanged. |
| `decision` | `images/mission20/chat.jpg` | The same neutral conversation supports uncertainty and the later decision without illustrating agreement prematurely. |

`pick-a-tour` stays deterministic UI with its existing 🎟️ motif. The board continues to reveal option identities,
price, duration, free status, start time and reactions at the existing steps. No generated infographic or success art.
EN / ES / FR share the exact mapping through `M23_SLOTS`; every original card-to-slot mapping is unchanged.
No dialogue, wording, answers, interactions, prior learning, No Help, Final or board logic was edited.

## Reuse review

Mission 21's city exploration image clearly communicates walking while keeping all tour facts in UI.
Mission 05's walking artwork contains a five-minute label, so it was rejected. Mission 04's walking scene is
less consistent with the current artwork. Mission 20's conversation has no itinerary or outcome information,
and can serve both social slots. No suitable existing sightseeing-boat illustration was found.
No separate tired-person, sunrise, clock or celebration image was created.

## Delivery

The sole new JPEG is reduced to a maximum dimension of 384px. Reused files remain unchanged.
Existing card styling uses `object-fit: contain`; no global or mission layout changes were made.
Production verification: blocked by existing Pages 404 at the time of this pass; hosting settings were not changed.

## Focused verification

Six focused asset, language-parity and reveal-order tests passed, as did typecheck, build and focused lint.
A temporary local fixture using the unchanged Mission 23 renderer was visually inspected at 360 / 390 / 430px:
boat, walking and social art remain contained without stretching or horizontal overflow; the board stays readable.
The fixture is not part of the repository or production build. Full pedagogical QA remains manual.
