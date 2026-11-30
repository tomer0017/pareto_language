# Mission 26 — Pharmacy & Health: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** No artwork was generated in this pass (Claude pass: deterministic UI and
emoji only). Every picture slot below renders a semantic emoji placeholder today (`practicePharmacy.ts` — `M26_SLOTS`,
`M26_PROPS`). When artwork lands, set the slot's `image` (a public path) and the cards switch to it in every language.

Five slots and one prop — the minimum for one visit. Do not add a picture per line.

## Rules for the artwork

- **The dosage is never artwork.** "Twice a day" and "after meals" are drawn by the 💊 PHARMACY CARD and the
  👀 YOUR INSTRUCTIONS tiles (deterministic UI text: `2× · 🍽️ → 💊`). No picture may show a number of doses, a clock,
  a calendar, a sunrise or sunset, a meal-and-pill sequence, pills counted out, or a box with readable text.
- **No medical advice in pictures.** No dose amount, no duration, no named brand, no "safe" sign, no doctor's verdict.
- **The information gap.** No picture may show a fact before it is said: not the medicine's name (penicillin), not the
  instruction, not the cold — the `allergy` picture shows a safety check, never a named medicine.
- One picture per slot, the same in English, French and Spanish (no text in the image).

## Slots (cards)

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `pharmacy` | 🧑‍⚕️ | "Hello! What's the matter?" | a pharmacist behind a counter, greeting a traveller: shelves out of focus, no readable labels |
| `headache` | 🤕 | "I have a headache." | the traveller with a hand to the forehead, at the counter |
| `allergy` | ⚠️ | "I see. Before I give you anything — any allergies?", "I'm allergic to penicillin." | the pharmacist pausing before handing anything over — a safety check: no named medicine, no warning text |
| `medicine` | 💊 | "How often do I take it?", "Twice a day, after meals." | a small medicine box on the counter, the traveller asking: no dose, no clock, no meal, no text |
| `cold` | 🤧 | "Do you have something for a cold?" | the traveller sneezing into a tissue (the illness — never snow, wind or a thermometer showing the weather) |

## Props (result only — never a choice, never a card)

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `pharmacy-card` | 📋 | the 💊 PHARMACY CARD result (✅ PHARMACY READY) — the card itself stays deterministic UI |

## Video

The standard resolver plays `videos/{lang}/{lang}_26.mp4` when the file is in the released build. Files named
`en_26.mp4`, `es_26.mp4` and `fr_26.mp4` exist in the local working tree but are **unrelated to this pass, untracked and
excluded from the release** until they are explicitly approved; the production build is made without them, so the
video step is safely skipped there. No video was created in this pass.
