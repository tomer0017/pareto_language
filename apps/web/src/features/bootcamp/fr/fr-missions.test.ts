import { describe, expect, it } from 'vitest';
import { DAYS_FR } from './index.js';
import { DAYS } from '../registry.js';
import { missionParity, unreachableOrDeadEnds } from '../parity.js';
import { dialogueTranscript } from '../transcript.js';

/**
 * French Bootcamp integrity (Part D2) — for EVERY built French mission: `fr.*` ids (progress/review
 * isolation), the spoken primary is French (never the English gloss), no dead-end branches, and the
 * transcript is fully bilingual (French line + en & he glosses). Structural parity vs English is
 * covered in parity.test.ts; this guards the CONTENT for no English leaks.
 */
const builtDays = Object.keys(DAYS_FR).map(Number).sort((a, b) => a - b);

describe('French missions — content integrity (no English leaks)', () => {
  it('every French mission item uses an fr.* id', () => {
    for (const d of builtDays) {
      for (const item of DAYS_FR[d]!.items) expect(item.id.startsWith('fr.')).toBe(true);
    }
  });

  it('every spoken dialogue line is French, not the English gloss', () => {
    for (const d of builtDays) {
      for (const dlg of Object.values(DAYS_FR[d]!.dialogues)) {
        for (const node of dlg.nodes) {
          if (node.en && node.tr?.en) expect(node.en).not.toBe(node.tr.en); // primary ≠ English gloss
          for (const c of node.choices ?? []) {
            if (c.en && c.tr?.en) expect(c.en).not.toBe(c.tr.en);
          }
        }
      }
    }
  });

  it('every mission transcript is fully bilingual (French + en & he glosses)', () => {
    for (const d of builtDays) {
      for (const dlg of Object.values(DAYS_FR[d]!.dialogues)) {
        const lines = dialogueTranscript(dlg);
        expect(lines.length).toBeGreaterThan(0);
        for (const l of lines) {
          expect(l.en.trim().length).toBeGreaterThan(0);      // French spoken line
          expect(l.tr?.en?.trim().length).toBeGreaterThan(0); // English gloss
          expect(l.tr?.he?.trim().length).toBeGreaterThan(0); // Hebrew gloss
        }
      }
    }
  });

  it('no dialogue branch dead-ends, and each mission structurally matches its English counterpart', () => {
    for (const d of builtDays) {
      for (const dlg of Object.values(DAYS_FR[d]!.dialogues)) expect(unreachableOrDeadEnds(dlg)).toEqual([]);
    }
    const report = missionParity('fr', DAYS, DAYS_FR);
    for (const m of report.perMission) expect(m.ok).toBe(true);
    expect(report.covered).toBe(builtDays.length);
  });

  it('French missions name no video file (videos are found by convention); only Missions 1–9, 11–17, 19–23 and 25–30 have video steps', () => {
    for (const d of builtDays) {
      expect(JSON.stringify(DAYS_FR[d]!)).not.toMatch(/\.mp4|introVideo/);
      expect(DAYS_FR[d]!.steps.some((s) => s.kind === 'video')).toBe((d >= 1 && d <= 3) || d === 5 || d === 6 || d === 7 || d === 8 || d === 10 || d === 22 || d === 30 || d === 31 || d === 32 || d === 4 || d === 13 || d === 33 || d === 16 || d === 18 || d === 34 || d === 35 || d === 24 || d === 36 || d === 37 || d === 25 || d === 26 || d === 27 || d === 28 || d === 29); // Mission 30's key is 29 (its own pass: mission30.test.ts); // Mission 29's key is 28 (its own pass: mission29.test.ts); // Mission 28's key is 27 (its own pass: mission28.test.ts); // Mission 27's key is 26 (its own pass: mission27.test.ts); // Mission 26's key is 25 (its own pass: mission26.test.ts); // Mission 04's key is 30, Mission 05's is 5, Mission 06's is 10, Mission 07's is 6, Mission 08's is 7, Mission 09's is 8, Mission 11's is 22, Mission 12's is 31, Mission 13's is 32, Mission 14's is 4, Mission 15's is 13, Mission 16's is 33, Mission 17's is 16, Mission 19's is 18, Mission 20's is 34, Mission 21's is 35, Mission 22's is 24
    }
  });
});
