# Mission 26 — Pharmacy & Health: asset manifest

READY visual pass: **one new pharmacy image**. Existing shop/help-desk scenes were inspected but do not clearly communicate a pharmacy. Reuse existing semantic icons and deterministic UI for every other meaning; no duplicate or extra symptom art.

| Slot / prop | Asset | Meaning and disclosure |
| --- | --- | --- |
| `pharmacy` | `images/mission26/pharmacy.jpg` | Calm traveller speaking with pharmacist; opening “Hello! What's the matter?” card only. Empty counter, no symptoms, named medicine, selected product, dose or treatment. |
| `headache` | 🤕 existing UI | Head/pain cue, unchanged. |
| `allergy` | ⚠️ existing UI | No penicillin bottle or chart; exact allergy stays in dialogue/text. |
| `medicine` | 💊 existing UI | Generic medicine cue; no brand or prescription. |
| `cold` | 🤧 existing UI | Illness, not temperature or weather. |
| `pharmacy-card` | 📋 existing UI | Progressive fact board and PHARMACY READY remain deterministic. |

## Information gap and frozen behavior

The dosage is never artwork. Existing `2×` and `🍽️ → 💊` remain deterministic UI, with unchanged reveal timing, choice tiles and exact wording. The artwork adds no headache, allergy, penicillin, medicine choice, frequency, meal timing or cold information. Anonymous blurred background stock establishes the pharmacy only; nothing is offered or selected.

Same image mapping for EN/ES/FR. No dialogue, answer, interaction, No Help, Final, prior-learning, pedagogy, dosage logic or Pharmacy Card changes. Only the pharmacy slot's image property changes production behavior. No renderer or layout changes.

## Production asset

Saved: `apps/web/public/images/mission26/pharmacy.jpg` — 384 × 256 JPEG, generated with the built-in image_gen tool, then reduced for the existing contain-fit card. No embedded text.

## Generation prompt

Final generation prompt: Use case: illustration-story. One landscape 3:2 premium modern friendly READY travel-language illustration. A young adult olive-skinned traveler with dark wavy hair, light stubble, teal overshirt, cream shirt and tan backpack calmly speaking with a friendly pharmacist wearing a plain white coat behind a clean modern neighborhood pharmacy counter. Clear pharmacy environment from softly blurred shelves of anonymous sealed boxes in the background and a small plain green pharmacy cross on the wall. Natural relaxed conversational posture, no symptoms, no touching head, no sneezing. Empty countertop, no product offered, held, selected or pointed to. No readable text, labels, brands, logos, names, digits, pills, pill counts, dosage, instructions, clocks, meals, forms, prescription, medical recommendation, hospital, examination, emergency, stethoscope or dramatic lighting. Sophisticated realistic painted illustration matching existing polished READY travel scenes, warm neutral light, friendly everyday setting, not childish, not clinical or stock-looking. Centered mobile-safe composition, one clear meaning: a conversation at a pharmacy.

## Verification

Ten focused M26 tests pass: visual assets, EN/ES/FR parity, progressive disclosure, deterministic dosage, Pharmacy Card state and interaction budget. Typecheck, build and focused ESLint pass. Normalized source comparison confirms only the image mapping/comment changed.

Native Chrome temporary production-component preview at 360 / 390 / 430: artwork uncropped, no horizontal overflow, Pharmacy Card and dosage tiles readable, no artwork over choices. Existing long card screens retain vertical scrolling. Full manual QA remains with the user.

## Video and release

`en_26.mp4`, `es_26.mp4`, `fr_26.mp4` remain untracked and untouched. Build is performed in a tracked-file copy with the new image, excluding those videos. No video resolver changes.

production verification blocked by existing Pages 404

No hosting/repository settings changed; no deployment attempted.
