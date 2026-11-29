# Mission 25 — Lost / Stolen / Police: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** No artwork was generated in this pass (Claude pass: deterministic UI and
emoji only). Every picture slot below renders a semantic emoji placeholder today (`practiceLost.ts` — `M25_SLOTS`,
`M25_PROPS`). When artwork lands, set the slot's `image` (a public path) and the cards switch to it in every language.

## Rules for the artwork

- **The information gap is the game.** No picture may show a fact before it is said: not where the police station is
  (near · on the left), not the bus, not the morning, not that a report is opened, not the passport.
- **No data in pictures.** MISSING · MAYBE STOLEN · STOLEN · NEAR / LEFT · BUS · THIS MORNING · REPORT YES · PASSPORT YES
  are deterministic UI, drawn by the 📁 CASE FILE board. Never put a direction arrow, a clock, a sky that tells the time
  of day, a bus number or a form with text into generated artwork.
- No thief in action: "lost or stolen?" is the learner's open question until they answer it.
- One picture per slot, the same in English, French and Spanish (no text in the image).

## Slots (cards)

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `phone-missing` | 📱 | "No. I can't find my phone." | a traveller patting an empty pocket in a street, worried: no phone in sight |
| `lost-or-stolen` | 🔎 | "Did you lose it?", "I don't know. I think it was stolen." | the traveller and a kind passer-by, the traveller unsure (a shrug): no thief, no crowd scene |
| `police-station` | 🚓 | "go to the police", "Where is the police station?", "It's near here, on the left." | a police station entrance from across a street: no arrow, no direction, no readable sign |
| `police-desk` | 👮 | "My phone was stolen.", "Where did it happen?" | the traveller at a police front desk, an officer listening: no form text |
| `bus-morning` | 🚌 | "On the bus this morning." | the inside of a city bus, a few passengers: no clock, no route number, no sunrise |
| `report` | 📝 | "Do you want to report it?", "Yes, I want to report it." | the officer starting a report on a screen or a pad: no readable text |

## Props (result only — never a choice, never a card)

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `case-file` | 📁 | the 📁 CASE FILE board and the result screen (✅ CASE STARTED) |

## Video

The standard resolver plays `videos/{lang}/{lang}_25.mp4` when the file exists; today there is none in any language,
so the video step is safely skipped. No video was created in this pass.
