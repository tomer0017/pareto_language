# Mission 24 — CHECKPOINT: City & Conversation: asset manifest

**No artwork was generated in this pass, as the brief asked.** Mission 24 runs on deterministic UI: the 🗺️ city route
(🚉 → 🧭 → 🍝 → 💬 → ✅), the people's figures (`npcCast.ts`: the station's staff, the waiter, a person) and emoji in the
choices. Nothing on screen needs a picture to be understood. If a later visual pass adds artwork, these are the only slots.

## Rules for any artwork

- **A checkpoint shows no answer.** No picture may show what a person is about to say: not the price, the platform, the
  number of stops, the free old town, the wrong dish, the destination, the duration.
- **No data in pictures.** Prices, times, platforms, durations and the six capability ticks are UI; never put a number,
  a word or a tick into generated artwork.
- One picture per stop, the same in English, French and Spanish (no text in the image).

## Optional slots (one per stop — shown on the stop's first turn and its closing, never in the scan, the mix or a repair)

| Slot | Placeholder | Stop | What the picture may show |
| --- | --- | --- | --- |
| `city-station` | 🚉 | Get around | a ticket counter in a station hall: no board, no clock, no platform number |
| `city-local` | 🧭 | Talk to locals | a friendly local at a café table outdoors: no leaflet, no price |
| `city-restaurant` | 🍝 | Fix a problem | a waiter at a table, a covered plate: the dish not visible |
| `city-hostel` | 💬 | Catch up | two travellers talking in a hostel common room: no map, no flag |

## Video

None. No `en_24` / `es_24` / `fr_24` file exists; the checkpoint itself is the event, so no video step is in the flow.
