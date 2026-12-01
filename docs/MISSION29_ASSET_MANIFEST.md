# Mission 29 — Dress Rehearsal: Full Evening: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** No artwork was generated in this pass (Claude pass: deterministic UI and
emoji only). Every picture slot below renders a semantic emoji placeholder today (`core/dressRehearsal.ts` —
`SCENES[].art`). When artwork lands, set the slot's `image` (a public path) and the scene switches to it in every
language.

**Visuals provide CONTEXT, never ANSWER DATA.** The evening's facts are in the dialogue. A picture may say WHERE the
learner is; it may never show what is about to be said or what is about to go wrong.

Two slots and one prop — fewer than four on purpose: the dinner, the meal and the payment all happen at the same
restaurant table, so they share one picture (and a separate "wrong meal" picture would announce the surprise). Prefer
reuse: Mission 07 (taxi), Mission 14 (restaurant), Mission 22 (the restaurant of the wrong dish).

## Rules for the artwork

- **No answer data before it is said** — nothing readable, and nothing that shows:
  - 🚕 taxi — no address, no destination, no meter or fare, no "city" landmark;
  - 🍴 restaurant — no table size (an empty table set for no particular number), no dish (no pasta, **no steak**), no
    water bottle, no bill, no amount, no card, no cash, no receipt, no card terminal.
- **The surprise is never drawn.** No picture shows the wrong dish, a frown, a warning sign or a waiter apologising — the
  steak exists only in the line "Here's your meal — one steak!".
- **No text in the image**, in any language — the same picture for English, French and Spanish.
- The speaker's figure stays the existing cast glyph (`npcFor`): 🧑‍✈️ the driver, 🧑‍🍳 the waiter.
- The progress strip (🚕 → 🍴 → 🍽️ → 👛, the meal becoming ⚠️ only once the steak is served), the written line, the
  replay button, the options, the one-line rescue and the result are deterministic UI — never artwork.

## Slots (scene pictures)

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `taxi-evening` | 🚕 | 🚕 RIDE — all three turns and the driver's goodbye | the back seat of a taxi at night, city lights through the window — no meter, no address, no landmark |
| `restaurant-evening` | 🍴 | 🍴 DINNER, the meal (⚠️) and 👛 PAY — every turn of the three moments, "Later…" included | a warm restaurant at night, an empty set table — no food, no drink, no bill, no terminal |

## Props

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `evening-progress` | 🚕 🍴 🍽️ 👛 | the progress strip — deterministic UI: the third stage is a neutral 🍽️ "Meal" until the steak is served, then ⚠️ "Problem"; payment is a neutral 👛 (never a card or cash) |

## Video

The standard resolver plays `videos/{lang}/{lang}_29.mp4` when the file is in the released build; none exists, so the
video step (after the evening, never before it) is safely skipped. The evening's video is never offered before the
mission is passed, nor mid-mission: it would show the wrong dish. The files named `en_26.mp4`, `es_26.mp4` and
`fr_26.mp4` in the local working tree belong to Mission 26, are untracked, and stay excluded from the release until
explicitly approved. No video was created in this pass.
