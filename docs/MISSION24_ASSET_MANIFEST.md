# Mission 24 — CHECKPOINT: City & Conversation: asset manifest

READY visual pass: **zero new images**, three existing files reused across four stop slots. No asset copies or restyling.

| Slot | Stop | Existing asset | Context / leak review |
| --- | --- | --- | --- |
| `city-station` | `transport` | `images/mission19/desk.jpg` | Station clerk and traveller; no readable destination, fare, time, platform or route data |
| `city-local` | `locals` | `images/mission20/chat.jpg` | Neutral conversation; no tour, price, recommendation or opinion encoded |
| `city-restaurant` | `problem` | `images/mission22/restaurant-problem.jpg` | Waiter and travellers; no visible meal, error or solution |
| `city-hostel` | `catch-up` | `images/mission20/chat.jpg` | Same social meaning, same image; conversation context rather than literal hostel interior; no past event, destination, plan or duration |

M21 destination/travel and M23 tour artwork were considered but would disclose specifics rather than neutral checkpoint context. No tired, clock, sunrise, success or checkpoint-specific art is needed.

## Presentation and deterministic UI

`cityCheckpointVisuals.ts` maps the existing stop IDs, independently of language. Artwork appears only on each stop's first turn and its closing. Scan, Quick Fix, City Mix, reveal, Final Micro-Repair and City Ready retain deterministic UI only. Route, progress, facts, figures, options and all existing text remain unchanged.

Images are decorative (`alt=""`), 160 × 90 px with `object-fit: contain`, in normal layout flow. They introduce no buttons, taps or overlays. Exact times, prices, destinations, opinions and solutions remain exclusively in the existing dialogue/UI. No checkpoint content, state transitions, adaptive behavior or interaction counts changed.

## Verification

- Asset paths resolve; eight image appearances on the clean path (four openings + four closings), identical for EN/ES/FR.
- Focused M24 visual, parity, frozen structure and interaction/tap-count tests pass.
- Typecheck, build and focused ESLint pass. Build uses a tracked-file copy excluding the untracked Mission 26 videos.
- Local native Chrome quick check of production CityView at 360 / 390 / 430 px: full image visible, no horizontal overflow or overlap; choices and route remain readable. This is a temporary preview fixture, not full manual mission QA.
- Frozen checkpoint engine and all language/content files are unchanged.
- `en_26.mp4`, `es_26.mp4`, `fr_26.mp4` remain untracked and untouched; not built, committed or deployed.

## Production

production verification blocked by existing Pages 404

No hosting or repository settings changed. No deployment attempted.

## Video

None added. Existing mission flow remains unchanged.
