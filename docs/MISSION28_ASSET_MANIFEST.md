# Mission 28 — No Subtitles: asset manifest

**VISUAL PRODUCTION REQUIRED IN ASTRA PASS.** No artwork was generated in this pass (Claude pass: deterministic UI and
emoji only). Every picture slot below renders a semantic emoji placeholder today (`core/noSubtitlesDay.ts` — `SCENES[].art`,
`noSubtitlesPlan().mixArt`). When artwork lands, set the slot's `image` (a public path) and the scene switches to it in
every language.

**Art supplies CONTEXT, never ANSWER DATA.** In this mission the information is in the audio. A picture may say WHERE the
learner is; it may never show what the other person is about to say.

Three slots and one prop — one picture per world, reused for all of that world's lines. Do not add a picture per line.
Reuse is preferred: Mission 19 (transport), Mission 14 (restaurant), Missions 20/21/23 (social / travel scenes).

## Rules for the artwork

- **No answer data before it is heard.** Nothing readable, and nothing that shows a fact the learner must catch by ear:
  - 🚉 station — no price (€3, €10), no cash or card, no platform number, no departure board or times, no museum, no
    count of stops;
  - 🍽️ restaurant — no table for two, no water bottle, no pasta (nor any dish), no bill;
  - 🌇 viewpoint — no old town, no "Mama Rosa" sign, no restaurant at all.
- **No text in the image**, in any language — the same picture for English, French and Spanish.
- **No subtitles by another route**: no speech bubble with words, no caption, no sign that repeats a line.
- The speaker's figure stays the existing cast glyph (`npcFor`): 🧑‍✈️ station staff, 🧑‍🍳 waiter, 🧑 a local.
- The progress strip (🚉 → 🍽️ → 🌇 → 🎧 → ✅), the waveform, the replay button, the options, the one-line rescue
  transcript and the result are deterministic UI — never artwork.

## Slots (scene pictures)

| Slot | Placeholder | Used by | What the picture shows |
| --- | --- | --- | --- |
| `station` | 🚉 | 🚉 GET AROUND — all four turns and the closing line | a ticket counter in a city station, seen from the traveller's side — no board, no prices, no platform signs |
| `restaurant` | 🍽️ | 🍽️ EAT OUT — all four turns (and the "Later…" turn) and the closing line | a warm restaurant entrance / dining room with empty, set tables — no food, no drinks, no bill |
| `viewpoint` | 🌇 | 🌇 TALK TO SOMEONE — all four turns and the closing line | a city viewpoint at golden hour with a friendly local beside the traveller — no old town landmark, no shop or restaurant names |

## Props

| Prop | Placeholder | Used by |
| --- | --- | --- |
| `no-subtitles-progress` | 🎧 | the 🎧 QUICK MIX rounds and the progress strip — a headphones mark, deterministic UI; no picture of a scene |

## Video

The standard resolver plays `videos/{lang}/{lang}_28.mp4` when the file is in the released build; none exists, so the
video step (after the performance, never before it) is safely skipped. A No Subtitles video is never offered before the
mission is passed, nor mid-mission: it would show the scenes. The files named `en_26.mp4`, `es_26.mp4` and `fr_26.mp4`
in the local working tree belong to Mission 26, are untracked, and stay excluded from the release until explicitly
approved. No video was created in this pass.
