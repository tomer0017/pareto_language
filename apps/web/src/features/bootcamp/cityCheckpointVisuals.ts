import type { CityPlan, CityScreen, CityStopId } from './cityCheckpoint.js';

/** Context only: shared across languages, with no journey details or answers. */
export const CITY_STOP_IMAGES: Readonly<Record<CityStopId, string>> = {
  transport: 'images/mission19/desk.jpg',
  locals: 'images/mission20/chat.jpg',
  problem: 'images/mission22/restaurant-problem.jpg',
  'catch-up': 'images/mission20/chat.jpg',
};

/** Only introduce/close a stop; scan, mix and all repair screens stay deterministic. */
export function citySceneImage(plan: CityPlan, screen: CityScreen): string | undefined {
  if (screen.kind === 'stop-end') return CITY_STOP_IMAGES[screen.stop.id];
  if (screen.kind === 'say' && screen.phase === 'run' && screen.stop
    && plan.run.find((turn) => turn.stop === screen.stop!.id)?.id === screen.task.id) {
    return CITY_STOP_IMAGES[screen.stop.id];
  }
  return undefined;
}
