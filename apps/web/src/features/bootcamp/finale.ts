import { BOOTCAMP_PLAN, type MissionPlan } from './plan.js';
import { travelReadiness } from './readiness.js';

/**
 * The capstone's finale (Mission 30's ✅ YOU'RE READY) — PURE, so it is unit-testable. No flag of its own: the journey's
 * completion is DERIVED from the existing progress model (`completedDays` → `travelReadiness`), exactly like Home's ring
 * and the Situations list.
 */

/** Whether finishing `day` now is its FIRST completion — the only time the finale celebrates (one confetti burst and the
 *  chime). A replay of a completed mission ends calmly: the same screen, no second celebration. */
export const isFirstCompletion = (completedBefore: readonly number[], day: number): boolean => !completedBefore.includes(day);

/** The finale's one line of progress — honest: "30 missions complete." only when every mission of the journey is done
 *  (missions are never locked, so the capstone can be reached first); otherwise how many are. Never a score. */
export function journeyTally(completedDays: readonly number[], isBuilt: (m: MissionPlan) => boolean, plan: readonly MissionPlan[] = BOOTCAMP_PLAN): { done: number; total: number; complete: boolean } {
  const r = travelReadiness({ completedDays: [...completedDays], stepIndex: {} }, isBuilt, plan);
  return { done: r.ready, total: r.total, complete: r.allDone && r.ready === r.total };
}
