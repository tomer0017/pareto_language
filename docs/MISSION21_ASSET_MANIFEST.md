# Mission 21 — Future Travel & Plans: asset manifest

**Status: READY.** Six shared visual slots for EN / ES / FR; four newly generated illustrations.

## Slots (`M21_SLOTS`)

| Slot | Asset | Meaning / source |
|---|---|---|
| `chat` | `images/mission20/chat.jpg` | Two travelers talking; reused unchanged from Mission 20 (original Mission 16). |
| `destination` | `images/mission21/destination.jpg` | Backpacker heading toward a Southeast Asian destination; new. Shared destination context, not a country label. |
| `hanoi` | `images/mission21/hanoi.jpg` | Traveler exploring old-quarter architecture and parked scooters; new. |
| `motorbike` | `images/mission21/motorbike.jpg` | Helmeted traveler riding through Vietnamese countryside; new. |
| `airport` | `images/mission21/airport.jpg` | Airport terminal in warm morning light; reduced copy of Mission 06 airport artwork. |
| `friend-home` | `images/mission21/friend-home.jpg` | Friend with everyday bag heading into a home and waving goodbye; new. Exclusive to `future.line.end`. |

## Deterministic prop

`next-trip` remains UI with its existing emoji. MY NEXT TRIP and ANOTHER TRIP retain their exact data,
sequence, duration and reveal state. No infographic, calendar, numbers, text or flags were generated.
Existing card-to-slot mappings and reveal order are unchanged. No dialogue, interaction, audio or video changes.

## Reuse and mobile

Chat and airport assets directly match the intended concepts. Mission 13's departure images show leaving
someone else's home, so they were not reused for the friend's return home. No existing Hanoi or motorbike
journey artwork matched the requested meanings.

Five compact JPEG files are added under Mission 21; chat uses its existing production path.
All six images have a maximum dimension of 384px, with centered subjects and no embedded text.
Source-resolution images are not shipped; original reused files are unchanged.
