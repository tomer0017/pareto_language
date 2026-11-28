# Mission 23 — Opinions, Feelings & Reactions: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** Astra was not available for this pass: no artwork was generated.
Every picture slot below renders a semantic emoji placeholder today (`practiceOpinions.ts` — `M23_SLOTS`,
`M23_PROPS`). When artwork lands, set the slot's `image` (a public path) and the cards switch to it in every language.

## Rules for the artwork

- **The information gap is the game.** Most facts come from the friend, so no picture may show a fact before the
  friend says it: not the price, not the boat tour's hour, not "free", not 06:00, not two hours, not the heat.
- **No data in pictures.** €50 · FREE · 1 hour · 06:00 · 2 hours · NO / MAYBE / YES are deterministic UI, drawn by
  the 🎟️ PICK A TOUR board. Never put a number, a price, a time, a duration or a reaction into generated artwork.
- One picture per slot, the same in English, French and Spanish (no text in the image).

## Slots (cards)

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `boat-tour` | 🚤 | the offer card, the reason card | a small tour boat at a pier: no price board, no clock |
| `walking-tour` | 🚶 | the walking-tour, "free / six" and "come on" cards | a small group walking with a guide in an old street: no sun, no clock, no sign |
| `friend-discussion` | 💬 | the opinion, the friend's disagreement, "I don't think so", "Why?", "That's strange", "Are you coming?" | two friends talking in front of tour leaflets: no readable text |
| `decision` | ✅ | "Maybe. I'm not sure — I'm tired", "Okay, let's do it", "Great! See you at six!" | the two friends agreeing (a nod, a high five): no time, no tour data |

## Props (result only — never a choice, never a card)

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `pick-a-tour` | 🎟️ | the result screen (🎟️ PICK A TOUR) |

## Video

The standard resolver plays `videos/{lang}/{lang}_23.mp4` when the file exists; today there is none in any language,
so the video step is safely skipped. No video was created in this pass.
