# Mission 27 — Emergency: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** No artwork was generated in this pass (Claude pass: deterministic UI and
emoji only). Every picture slot below renders a semantic emoji placeholder today (`practiceEmergency.ts` — `M27_SLOTS`,
`M27_PROPS`). When artwork lands, set the slot's `image` (a public path) and the cards switch to it in every language.

Five slots and one prop — the minimum for one call. Do not add a picture per line.

## Rules for the artwork

- **No first aid.** No picture may show treatment, bandages, CPR, a recovery position, medicine, blood, a wound, an
  injury type or anyone moving the injured person. The dispatcher says "stay there" and "stay with the person" — that is
  all the pictures may say.
- **No emergency number, no logo.** No 112 / 911 / 999 or any number on a phone screen, no real service livery or
  badge, no readable text.
- **The information gap.** No picture may show a fact before it is said. The dispatcher's questions ("what's wrong?",
  "are you hurt?", "an ambulance or the police?") all use the `emergency-call` picture — never the injured person, never
  the ambulance, never the place.
- **Same class, same treatment.** The ambulance-or-police choice has no picture of either service; the ⏳ instruction
  taps (stay · leave · call later) are deterministic UI (one emoji and one caption each), never artwork.
- One picture per slot, the same in English, French and Spanish (no text in the image).

## Slots (cards)

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `emergency-call` | 🚨 | "Emergency services — what's wrong?", "I need help.", "Are you hurt?", "Do you need an ambulance or the police?" | a traveller on the phone, calm and focused — the call itself: no injured person, no vehicle, no number on screen |
| `someone-hurt` | 🤕 | "No, but someone is hurt." | the traveller, unhurt, crouching beside a person sitting on the ground — no wound, no blood, no treatment |
| `ambulance` | 🚑 | "Please call an ambulance." | an ambulance arriving, seen from a distance — no readable markings, no number |
| `train-station` | 🚉 | "I'm at the train station." | a train-station concourse or platform — no readable signs or station name |
| `stay-with-person` | 🧍 | "Good. Stay there, and stay with the person.", "Okay, I'll stay here." | the traveller staying beside the person, phone in hand, waiting — nobody moved, nothing being done to the person |

## Props (result only — never a choice, never a card)

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `emergency-card` | 📋 | the 🚨 EMERGENCY CALL result (✅ CALL COMPLETE) — the board itself stays deterministic UI |

## Video

The standard resolver plays `videos/{lang}/{lang}_27.mp4` when the file is in the released build; none exists, so the
video step is safely skipped. The files named `en_26.mp4`, `es_26.mp4` and `fr_26.mp4` in the local working tree belong
to Mission 26, are untracked, and stay excluded from the release until explicitly approved. No video was created in
this pass.
